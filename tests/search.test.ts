import { eq } from "drizzle-orm"
import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { board, project } from "@/db/schema"
import { setCardArchived } from "@/features/cards/archive-service"
import { listRecent, searchEverything } from "@/features/search/queries"
import { ANNA, EVE, resetUsers, setUp } from "./automation-board"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})
vi.mock("@/lib/env", () => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "unused", MAX_UPLOAD_MB: 1 },
}))

beforeEach(resetUsers)

const titles = async (text: string, who = ANNA) =>
  (await searchEverything(who, text)).cards.map(({ title }) => title)

it("lists titles before descriptions, and archived cards last", async () => {
  const { add } = await setUp()
  const old = await add({ title: "Export feature" })
  await add({ title: "Export to PDF" })
  await add({ title: "Reports", description: "With an **ex**port button" })
  await setCardArchived(ANNA, { cardId: old, isArchived: true })

  expect(await titles("export")).toEqual(["Export to PDF", "Reports", "Export feature"])
  expect((await searchEverything(ANNA, "export")).cards.map((card) => card.isArchived)).toEqual([
    false,
    false,
    true,
  ])
})

it("needs every word, in any order and wherever it is", async () => {
  const { add } = await setUp()
  await add({ title: "Guest portal", description: "Reactions on photos" })
  await add({ title: "Guest list" })
  expect(await titles("  photos   GUEST ")).toEqual(["Guest portal"])
  expect(await titles("guest 100%")).toEqual([])
  expect(await titles("   ")).toEqual([])
})

it("puts the card with that code first", async () => {
  const { projectId, add } = await setUp()
  const [{ key }] = await db.select().from(project).where(eq(project.id, projectId))
  await add({ title: "First" })
  await add({ title: `Like ${key}-1` })
  expect(await titles(`${key.toLowerCase()}-1`)).toEqual(["First", `Like ${key}-1`])
})

it("finds boards, with the help of the project's name, and projects", async () => {
  const { projectId, boardId } = await setUp()
  await db.update(project).set({ name: "Garden" }).where(eq(project.id, projectId))
  await db.update(board).set({ name: "Bugs" }).where(eq(board.id, boardId))

  const found = async (text: string) => {
    const { boards, projects } = await searchEverything(ANNA, text)
    return [boards.map(({ id }) => id), projects.map(({ id }) => id)]
  }
  expect(await found("garden bug")).toEqual([[boardId], []])
  expect(await found("garden")).toEqual([[], [projectId]])
})

it("shows nothing to people outside the project", async () => {
  const { boardId, add } = await setUp()
  const cardId = await add({ title: "Secret" })
  const nothing = { cards: [], boards: [], projects: [] }
  expect(await searchEverything(EVE, "secret")).toEqual(nothing)
  expect(await listRecent(EVE, { cards: [cardId], boards: [boardId] })).toEqual(nothing)
})

it("lists recent items in the order they were viewed, without deleted ones", async () => {
  const { boardId, add } = await setUp()
  const [a, b] = [await add({ title: "A" }), await add({ title: "B" })]
  const recent = await listRecent(ANNA, { cards: [b, crypto.randomUUID(), a], boards: [boardId] })
  expect(recent.cards.map(({ id }) => id)).toEqual([b, a])
  expect(recent.boards.map(({ id }) => id)).toEqual([boardId])
})
