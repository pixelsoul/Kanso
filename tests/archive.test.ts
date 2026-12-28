import { eq } from "drizzle-orm"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { boardColumn, card, project } from "@/db/schema"
import { listActivity } from "@/features/activity/queries"
import { findCards, findCardsSchema } from "@/features/ai-access/mcp/find-cards"
import { ARCHIVE_RULE } from "@/features/archive/archive-rule"
import { listArchivedCards } from "@/features/archive/queries"
import { runTimedAutomations } from "@/features/automations/run-timed"
import { getArchivedCard, getBoard, listBoardSummaries } from "@/features/boards/queries"
import { listCardsDueBetween } from "@/features/calendar/queries"
import { archiveColumn, setCardArchived } from "@/features/cards/archive-service"
import { createComment } from "@/features/cards/comment-service"
import { listAssignedCards } from "@/features/cards/queries"
import { deleteCard, updateCard } from "@/features/cards/service"
import { listCardFacts } from "@/features/statistics/queries"
import { exportProject } from "@/features/transfer/export-service"
import { writeFile } from "@/features/transfer/file"
import { importProject } from "@/features/transfer/import-service"
import { ANNA, BEN, EVE, read, resetUsers, setUp } from "./automation-board"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})
vi.mock("@/lib/env", () => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "unused", MAX_UPLOAD_MB: 1 },
}))

beforeEach(resetUsers)
afterEach(() => void vi.useRealTimers())

const archive = (cardId: string, isArchived = true, who = ANNA) =>
  setCardArchived(who, { cardId, isArchived })

const titlesOn = async (boardId: string) =>
  (await getBoard(boardId))!.columns.map(({ cards }) => cards.map(({ title }) => title))

const inArchive = async (boardId: string, text?: string) =>
  (await listArchivedCards(boardId, { text, page: 1 })).cards.map(({ title }) => title)

it("takes a card off everything but the archive, and puts it back where it was", async () => {
  const { projectId, boardId, add } = await setUp()
  const dueDate = "2026-06-12"
  await add({ title: "A" })
  const cardId = await add({ title: "B", assigneeId: ANNA, dueDate })
  await add({ title: "C" })
  await createComment(BEN, { cardId, body: "Hello" })

  const places = async () => ({
    board: (await titlesOn(boardId))[0],
    tile: (await listBoardSummaries([projectId]))[0].columns[0].cardCount,
    assigned: (await listAssignedCards(ANNA)).length,
    calendar: (await listCardsDueBetween(ANNA, dueDate, dueDate)).length,
    ai: (await findCards(ANNA, findCardsSchema.parse({}))).cards.length,
    archive: await inArchive(boardId),
  })
  const before = await places()
  expect(before).toMatchObject({ board: ["A", "B", "C"], tile: 3, assigned: 1, calendar: 1, ai: 3 })

  await archive(cardId)
  await archive(cardId)
  expect(await places()).toEqual({
    board: ["A", "C"],
    tile: 2,
    assigned: 0,
    calendar: 0,
    ai: 2,
    archive: ["B"],
  })
  expect((await getBoard(boardId))!.columns[0].archivedCount).toBe(1)
  expect(await getArchivedCard(boardId, cardId)).toMatchObject({ comments: [{ body: "Hello" }] })
  const found = await findCards(ANNA, findCardsSchema.parse({ isArchived: true }))
  expect(found.cards).toMatchObject([{ id: cardId }])

  await archive(cardId, false, BEN)
  expect(await places()).toEqual(before)
  const { entries } = await listActivity(projectId, { cardId, kind: "archived" })
  expect(entries.map(({ actorId, event }) => [actorId, event.type])).toEqual([
    [BEN, "card.restored"],
    [ANNA, "card.archived"],
  ])
})

it("only lets members archive, and archived cards stay in their column", async () => {
  const { todo, doing, add, move } = await setUp()
  const cardId = await add()
  await expect(archive(cardId, true, EVE)).rejects.toThrow()
  await expect(archiveColumn(EVE, { columnId: todo.id })).rejects.toThrow()
  await archive(cardId)
  await expect(move(cardId, doing.id)).rejects.toThrow("archived")
})

it("archives a whole column as one entry", async () => {
  const { projectId, boardId, todo, doing, add } = await setUp()
  await archive(await add({ title: "Earlier" }))
  await add({ title: "A" })
  await add({ title: "B" })
  await add({ title: "Other", columnId: doing.id })
  expect(await archiveColumn(ANNA, { columnId: todo.id })).toBe(2)
  expect(await archiveColumn(ANNA, { columnId: todo.id })).toBe(0)
  expect(await titlesOn(boardId)).toEqual([[], ["Other"], []])
  const { entries } = await listActivity(projectId, { kind: "archived" })
  expect(entries).toHaveLength(2)
  expect(entries[0].event).toMatchObject({
    name: todo.name,
    cards: [{ title: "A" }, { title: "B" }],
  })
})

it("searches titles, descriptions and codes, and deletes for good", async () => {
  const { boardId, add } = await setUp()
  const ids = [await add({ title: "Red door" }), await add({ title: "Blue door" })]
  await updateCard(ANNA, { cardId: ids[0], description: "Needs 100% paint" })
  for (const id of ids) await archive(id)
  expect(await inArchive(boardId, "DOOR")).toHaveLength(2)
  expect(await inArchive(boardId, "100%")).toEqual(["Red door"])
  expect(await inArchive(boardId, "shop-2")).toEqual(["Blue door"])
  await deleteCard(ANNA, { cardId: ids[0] })
  expect(await inArchive(boardId)).toEqual(["Blue door"])
})

it("keeps finished cards in the statistics, but not given up ones", async () => {
  const { projectId, done, add, move } = await setUp()
  const [finished, givenUp] = [await add({ title: "Finished" }), await add({ title: "Given up" })]
  await move(finished, done.id)
  await archive(finished)
  await archive(givenUp)
  expect(await listCardFacts(projectId)).toMatchObject([{ title: "Finished", isArchived: true }])
})

it("archives cards some days after they were finished, also ones from before the rule", async () => {
  const { boardId, done, when, add, move } = await setUp()
  const [old, open, recent] = [await add(), await add(), await add()]
  await move(old, done.id)
  vi.setSystemTime(new Date("2026-06-23T12:00:00Z"))
  await move(recent, done.id)
  await when(ARCHIVE_RULE.trigger, ...ARCHIVE_RULE.actions)
  const archived = () =>
    Promise.all([old, open, recent].map(async (id) => (await read(id))!.archivedAt !== null))

  await runTimedAutomations()
  expect(await archived()).toEqual([false, false, false])
  vi.setSystemTime(new Date("2026-06-24T00:01:00Z"))
  await runTimedAutomations()
  expect(await archived()).toEqual([true, false, false])

  // Restoring starts the days over.
  await archive(old, false)
  await runTimedAutomations()
  expect(await archived()).toEqual([false, false, false])
  vi.setSystemTime(new Date("2026-07-08T00:01:00Z"))
  await runTimedAutomations()
  expect(await archived()).toEqual([true, false, true])
  expect(await inArchive(boardId)).toHaveLength(2)
})

it("copes with finished cards whose time is unknown", async () => {
  const { done, when, add, move } = await setUp()
  const cardId = await add()
  await move(cardId, done.id)
  await db.update(card).set({ doneAt: null }).where(eq(card.id, cardId))
  await when(ARCHIVE_RULE.trigger, ...ARCHIVE_RULE.actions)
  vi.setSystemTime(new Date("2026-06-24T12:00:00Z"))
  await runTimedAutomations()
  expect((await read(cardId))!.archivedAt).not.toBeNull()
})

it("runs no other automations for archived cards, nor counts them", async () => {
  const { doing, when, add, move } = await setUp()
  await when({ type: "prioritized" }, { type: "setDue", days: 1 })
  await when(
    { type: "crowded", columnId: doing.id, count: 1 },
    { type: "priority", priority: "urgent" },
  )
  const cardId = await add()
  await move(cardId, doing.id)
  await archive(cardId)
  await updateCard(ANNA, { cardId, priority: "low" })
  expect(await read(cardId)).toMatchObject({ dueDate: null, priority: "low" })
  const next = await add()
  await move(next, doing.id)
  expect(await read(next)).toMatchObject({ priority: "none" })
})

it("keeps the archive in a full export", async () => {
  const { projectId, add } = await setUp()
  await archive(await add({ title: "Old" }))
  const { bytes } = writeFile(await exportProject(ANNA, projectId, "full"), "full")
  await db.delete(project)
  const file = new File([new Uint8Array(bytes)], "export")
  await importProject(ANNA, { file })
  const [column] = await db.query.boardColumn.findMany({ orderBy: boardColumn.position })
  expect(await titlesOn(column.boardId)).toEqual([[], [], []])
  expect(await inArchive(column.boardId)).toEqual(["Old"])
})
