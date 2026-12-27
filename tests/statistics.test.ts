import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { project, user } from "@/db/schema"
import { getBoard } from "@/features/boards/queries"
import { createBoard } from "@/features/boards/service"
import { createCard, moveCard } from "@/features/cards/service"
import { createProject } from "@/features/projects/service"
import { listBoardOutlines, listCardFacts } from "@/features/statistics/queries"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})

vi.mock("@/lib/env", () => ({
  env: { UPLOADS_DIR: "unused-by-these-tests", MAX_UPLOAD_MB: 1 },
}))

const OWNER = "owner"

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db.insert(user).values({ id: OWNER, name: OWNER, email: "owner@example.com" })
})

it("reads the cards of every board in the project, and of no other", async () => {
  const { id: projectId } = await createProject(OWNER, { name: "One", key: "ONE" })
  const { id: otherId } = await createProject(OWNER, { name: "Two", key: "TWO" })
  const boardIds: string[] = []
  for (const [id, name] of [
    [projectId, "First"],
    [projectId, "Second"],
    [otherId, "Elsewhere"],
  ]) {
    const { id: boardId } = await createBoard(OWNER, { projectId: id, name })
    const [todo, , done] = (await getBoard(boardId))!.columns
    const { id: cardId } = await createCard(OWNER, { columnId: todo.id, title: name })
    if (name === "Second") await moveCard(OWNER, { cardId, columnId: done.id, beforeCardId: null })
    boardIds.push(boardId)
  }

  const facts = await listCardFacts(projectId)
  expect(facts.toSorted((a, b) => a.title.localeCompare(b.title))).toMatchObject([
    { title: "First", boardId: boardIds[0], isDone: false, doneAt: null },
    { title: "Second", boardId: boardIds[1], isDone: true, doneAt: expect.any(Date) },
  ])
  const outlines = await listBoardOutlines(projectId)
  expect(outlines.map(({ name, columns }) => [name, columns.length])).toEqual([
    ["First", 3],
    ["Second", 3],
  ])
})
