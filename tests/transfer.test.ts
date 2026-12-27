import { asc, eq } from "drizzle-orm"
import { strToU8, unzipSync, zipSync } from "fflate"
import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { boardColumn, comment, project, user } from "@/db/schema"
import { getBoard } from "@/features/boards/queries"
import { createBoard } from "@/features/boards/service"
import { createComment } from "@/features/cards/comment-service"
import { createCard, updateCard } from "@/features/cards/service"
import { createSubtask } from "@/features/cards/subtask-service"
import { createLabel, createLabelOnCard } from "@/features/labels/service"
import { createProject } from "@/features/projects/service"
import { exportBoard, exportProject } from "@/features/transfer/export-service"
import { readFile, writeFile } from "@/features/transfer/file"
import type { Content, Transfer } from "@/features/transfer/format"
import { importBoard, importProject } from "@/features/transfer/import-service"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

vi.mock("@/lib/env", () => ({
  env: { UPLOADS_DIR: "unused-by-these-tests", MAX_UPLOAD_MB: 1 },
}))

const OWNER = "owner"
const OTHER = "other"

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db.insert(user).values(
    [OWNER, OTHER].map((id) => ({ id, name: id, email: `${id}@example.com` })),
  )
})

const asFile = (transfer: Transfer, content: Content = "full") =>
  new File([new Uint8Array(writeFile(transfer, content).bytes)], "export")

/** A project with one full card, a plain one in another column, and a label nothing uses. */
async function setUp() {
  const { id: projectId } = await createProject(OWNER, { name: "Home Lab", key: "HL" })
  const { id: boardId } = await createBoard(OWNER, { projectId, name: "Servers" })
  const [todo, doing] = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, boardId),
    orderBy: asc(boardColumn.position),
  })
  const { id: cardId } = await createCard(OWNER, {
    columnId: todo.id,
    title: "Replace disk",
    priority: "high",
    dueDate: "2027-01-05",
    assigneeId: OWNER,
  })
  await updateCard(OWNER, { cardId, description: "In the NAS" })
  await createLabelOnCard(OWNER, { cardId, name: "Hardware", color: "red" })
  await createLabel(OWNER, { projectId, name: "Unused", color: "blue" })
  for (const title of ["one", "two", "three"]) await createSubtask(OWNER, { cardId, title })
  await createComment(OWNER, { cardId, body: "mine" })
  await db.insert(comment).values({ cardId, body: "theirs", authorId: OTHER })
  await createCard(OWNER, { columnId: doing.id, title: "Second" })
  return { projectId, boardId, cardId }
}

async function boardOf(projectId: string) {
  const found = await db.query.board.findFirst({ where: (board, { eq }) => eq(board.projectId, projectId) })
  return (await getBoard(found!.id))!
}

it("brings back a whole project the same as it was", async () => {
  const { projectId } = await setUp()
  const before = await exportProject(OWNER, projectId, "full")
  const { id } = await importProject(OWNER, { file: asFile(before) })
  expect(id).not.toBe(projectId)
  expect(await exportProject(OWNER, id, "full")).toEqual(before)

  const [todo] = (await boardOf(id)).columns
  expect(todo.cards[0]).toMatchObject({ number: 1, assigneeId: OWNER, createdBy: { id: OWNER } })
  expect(todo.cards[0].subtasks.map(({ title }) => title)).toEqual(["one", "two", "three"])
  const { id: next } = await createCard(OWNER, { columnId: todo.id, title: "New" })
  const added = (await boardOf(id)).columns[0].cards.find((card) => card.id === next)
  expect(added?.number).toBe(3)
})

it("gives the importer only what is under their own name", async () => {
  const { projectId } = await setUp()
  const { id } = await importProject(OTHER, { file: asFile(await exportProject(OWNER, projectId, "full")) })
  const imported = await boardOf(id)
  expect(imported.project.members.map(({ userId }) => userId)).toEqual([OTHER])
  const [card] = imported.columns[0].cards
  expect(card.assigneeId).toBeNull()
  expect(card.comments).toMatchObject([
    { body: "mine", authorId: null, authorName: "owner" },
    { body: "theirs", authorId: OTHER, authorName: null },
  ])
})

it("keeps cards, people and email addresses out of the files that shouldn't have them", async () => {
  const { projectId, boardId } = await setUp()
  const template = await exportProject(OWNER, projectId, "template")
  expect(template.labels.map(({ name }) => name).sort()).toEqual(["Hardware", "Unused"])
  expect(JSON.stringify(template)).not.toMatch(/Replace disk|owner|theirs/)
  const board = await exportBoard(OWNER, boardId, "full")
  expect(board.labels.map(({ name }) => name)).toEqual(["Hardware"])
  expect(JSON.stringify(board)).not.toContain("@example.com")
  const { id } = await importProject(OWNER, { file: asFile(template, "template") })
  expect((await boardOf(id)).columns.map(({ name, cards }) => [name, cards.length])).toEqual([
    ["To do", 0], ["In progress", 0], ["Done", 0],
  ])
})

it("adds a board to a project that has cards and labels of its own", async () => {
  const { projectId, boardId } = await setUp()
  const file = asFile(await exportBoard(OWNER, boardId, "full"))
  const { id } = await importBoard(OWNER, { projectId, file })
  const imported = (await getBoard(id))!
  expect(imported.columns.flatMap(({ cards }) => cards.map(({ number }) => number))).toEqual([3, 4])
  expect(imported.project.labels.map(({ name }) => name)).toEqual(["Hardware", "Unused"])
  expect(imported.columns[0].cards[0].cardLabels).toHaveLength(1)
  await createCard(OWNER, { columnId: imported.columns[0].id, title: "Next" })
  expect((await getBoard(id))!.columns[0].cards.at(-1)?.number).toBe(5)
})

it("handles boards larger than one database statement can hold", async () => {
  const { boardId } = await setUp()
  const small = await exportBoard(OWNER, boardId, "full")
  const [first] = small.board.columns[0].cards
  small.board.columns[1].cards = []
  small.board.columns[0].cards = Array.from({ length: 2_500 }, (_, i) => ({ ...first, number: i + 1, comments: [] }))
  const { id: projectId } = await createProject(OWNER, { name: "Big", key: "BIG" })
  const { id } = await importBoard(OWNER, { projectId, file: asFile(small) })
  const imported = await exportBoard(OWNER, id, "full")
  expect(imported.board.columns[0].cards.map(({ number }) => number)).toEqual(
    small.board.columns[0].cards.map(({ number }) => number),
  )
})

it("lets only members export or add to a project", async () => {
  const { projectId, boardId } = await setUp()
  const file = asFile(await exportBoard(OWNER, boardId, "full"))
  for (const attempt of [
    () => exportProject(OTHER, projectId, "full"),
    () => exportBoard(OTHER, boardId, "template"),
    () => importBoard(OTHER, { projectId, file }),
  ]) await expect(attempt()).rejects.toThrow("not found")
})

it("explains why a file can't be imported, and adds nothing", async () => {
  const { projectId, boardId } = await setUp()
  const whole = await exportProject(OWNER, projectId, "full")
  const board = await exportBoard(OWNER, boardId, "full")
  const raw = (text: string) => new File([text], "x")
  const twice = structuredClone(whole)
  twice.boards.push(twice.boards[0])

  const cases: [File, string][] = [
    [raw("hello"), "isn't a project or board export"],
    [raw("{}"), "isn't a project or board export"],
    [raw("PK broken"), "isn't a project or board export"],
    [new File([new Uint8Array(zipSync({ "other.txt": strToU8("x") }))], "x"), "isn't a project or board"],
    [raw(JSON.stringify({ ...whole, version: 2 })), "newer version"],
    [raw(JSON.stringify({ ...whole, labels: "x" })), "damaged"],
    [asFile(twice), "same number"],
    [asFile(board), "holds one board"],
  ]
  for (const [file, message] of cases) {
    await expect(importProject(OWNER, { file })).rejects.toThrow(message)
  }
  await expect(importBoard(OWNER, { projectId, file: asFile(whole) })).rejects.toThrow("whole project")
  expect(await db.$count(project)).toBe(1)
})

it("still reads a full copy that has other files next to the data", async () => {
  const { projectId } = await setUp()
  const whole = await exportProject(OWNER, projectId, "full")
  const files = unzipSync(writeFile(whole, "full").bytes)
  expect(readFile(zipSync({ ...files, "attachments/photo.jpg": new Uint8Array(9) }))).toEqual(whole)
})

it("keeps when cards were done, and reads files from before that was exported", async () => {
  const { projectId, boardId } = await setUp()
  const done = (await getBoard(boardId))!.columns[2]
  await createCard(OWNER, { columnId: done.id, title: "Finished" })
  const exported = await exportProject(OWNER, projectId, "full")
  const [card] = exported.boards[0].columns[2].cards
  expect(card.doneAt).not.toBeNull()

  const { id } = await importProject(OWNER, { file: asFile(exported) })
  expect((await boardOf(id)).columns[2].cards[0].doneAt).toEqual(new Date(card.doneAt!))

  Reflect.deleteProperty(card, "doneAt")
  const { id: older } = await importProject(OWNER, { file: asFile(exported) })
  expect((await boardOf(older)).columns[2].cards[0].doneAt).toBeNull()
})
