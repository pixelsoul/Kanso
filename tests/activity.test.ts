import { asc, eq } from "drizzle-orm"
import { beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { attachment, boardColumn, comment, project, subtask, user } from "@/db/schema"
import { typesOfKind, type EventKind } from "@/features/activity/events"
import { listActivity } from "@/features/activity/queries"
import { createAttachment, deleteAttachment } from "@/features/attachments/service"
import { createBoard, deleteBoard, updateBoard } from "@/features/boards/service"
import { createComment, deleteComment } from "@/features/cards/comment-service"
import { createCard, deleteCard, moveCard, updateCard } from "@/features/cards/service"
import { createSubtask, deleteSubtask, updateSubtask } from "@/features/cards/subtask-service"
import { createColumn, deleteColumn, moveColumn, updateColumn } from "@/features/columns/service"
import {
  createLabel,
  createLabelOnCard,
  deleteLabel,
  setCardLabel,
  updateLabel,
} from "@/features/labels/service"
import { createInvite, deleteInvite, joinProject } from "@/features/members/invite-service"
import { getInvite } from "@/features/members/queries"
import { removeMember, setMemberRole } from "@/features/members/service"
import { createProject, deleteProject, renameProject } from "@/features/projects/service"
import { exportBoard, exportProject } from "@/features/transfer/export-service"
import { writeFile } from "@/features/transfer/file"
import { importBoard, importProject } from "@/features/transfer/import-service"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})
vi.mock("@/lib/env", () => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "unused", MAX_UPLOAD_MB: 1 },
}))
vi.mock("@/features/attachments/storage", () => ({
  saveFile: async () => 5,
  deleteFiles: async () => {},
}))

const OWNER = "owner"
const OTHER = "other"

beforeEach(async () => {
  await db.delete(project)
  await db.delete(user)
  await db
    .insert(user)
    .values([OWNER, OTHER].map((id) => ({ id, name: id, email: `${id}@example.com` })))
})

async function setUp() {
  const { id: projectId } = await createProject(OWNER, { name: "Home Lab", key: "HL" })
  const { id: boardId } = await createBoard(OWNER, { projectId, name: "Servers" })
  const columns = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, boardId),
    orderBy: asc(boardColumn.position),
  })
  const add = (title: string) =>
    createCard(OWNER, { columnId: columns[0].id, title, assigneeId: null })
  let seen = 0
  /** What was recorded since the last time this was asked, oldest first. */
  const news = async () => {
    const { entries } = await listActivity(projectId)
    const fresh = entries.filter((entry) => entry.id > seen).toReversed()
    seen = entries[0].id
    return fresh.map((entry) => entry.event)
  }
  return { projectId, boardId, columns, add, news }
}

it("records everything about a card, but not what changes nothing", async () => {
  const { projectId, columns, add, news } = await setUp()
  await news()
  const { id: cardId } = await add("Disk")
  await updateCard(OWNER, { cardId, title: "Disks", description: "Two", priority: "high" })
  await updateCard(OWNER, { cardId, title: "Disks", dueDate: "2027-01-05", assigneeId: OWNER })
  await updateCard(OWNER, { cardId, dueDate: null, assigneeId: null })
  await moveCard(OWNER, { cardId, columnId: columns[0].id, beforeCardId: null })
  await moveCard(OWNER, { cardId, columnId: columns[2].id, beforeCardId: null })
  expect(await news()).toEqual([
    { type: "card.created", column: "To do" },
    { type: "card.renamed", from: "Disk", to: "Disks" },
    { type: "card.described" },
    { type: "card.priority", from: "none", to: "high" },
    { type: "card.due", from: null, to: "2027-01-05" },
    { type: "card.assigned", from: null, to: OWNER },
    { type: "card.due", from: "2027-01-05", to: null },
    { type: "card.assigned", from: OWNER, to: null },
    { type: "card.moved", from: "To do", to: "Done" },
  ])

  await createSubtask(OWNER, { cardId, title: "Buy" })
  const subtaskId = (await db.query.subtask.findFirst({ where: eq(subtask.cardId, cardId) }))!.id
  await updateSubtask(OWNER, { subtaskId, isDone: true })
  await updateSubtask(OWNER, { subtaskId, isDone: true })
  await deleteSubtask(OWNER, { subtaskId })
  await createComment(OWNER, { cardId, body: "secret words" })
  const commentId = (await db.query.comment.findFirst({ where: eq(comment.cardId, cardId) }))!.id
  await deleteComment(OWNER, { commentId })
  await createAttachment(OWNER, { cardId, name: "a.txt" }, new ReadableStream())
  const file = await db.query.attachment.findFirst({ where: eq(attachment.cardId, cardId) })
  await deleteAttachment(OWNER, { attachmentId: file!.id })
  const { id: labelId } = await createLabelOnCard(OWNER, { cardId, name: "Hot", color: "red" })
  await setCardLabel(OWNER, { cardId, labelId, attached: true })
  await setCardLabel(OWNER, { cardId, labelId, attached: false })
  await deleteCard(OWNER, { cardId })
  const events = await news()
  expect(events).toEqual([
    { type: "subtask.created", name: "Buy" },
    { type: "subtask.done", name: "Buy", isDone: true },
    { type: "subtask.deleted", name: "Buy" },
    { type: "comment.created" },
    { type: "comment.deleted" },
    { type: "file.created", name: "a.txt" },
    { type: "file.deleted", name: "a.txt" },
    { type: "label.created", name: "Hot" },
    { type: "card.labeled", name: "Hot" },
    { type: "card.unlabeled", name: "Hot" },
    { type: "card.deleted", column: "Done" },
  ])

  const [last] = (await listActivity(projectId, { cardId })).entries
  expect(last).toMatchObject({
    card: null,
    cardNumber: 1,
    cardTitle: "Disks",
    actor: { id: OWNER },
  })
})

it("records boards and columns, with the cards that went along with them", async () => {
  const { projectId, boardId, columns, add, news } = await setUp()
  await add("One")
  await add("Two")
  await createCard(OWNER, { columnId: columns[1].id, title: "Three" })
  await news()
  const { id: columnId } = await createColumn(OWNER, { boardId, name: "Later" })
  await updateColumn(OWNER, { columnId, name: "Someday", color: "pink", isDone: true })
  await updateColumn(OWNER, { columnId, name: "Someday" })
  await moveColumn(OWNER, { columnId, beforeColumnId: columns[0].id })
  await deleteColumn(OWNER, { columnId: columns[0].id })
  await updateBoard(OWNER, { boardId, name: "Machines", showDescriptions: false })
  await deleteBoard(OWNER, { boardId })
  expect(await news()).toEqual([
    { type: "column.created", name: "Later" },
    { type: "column.renamed", from: "Later", to: "Someday" },
    { type: "column.recolored", name: "Someday" },
    { type: "column.done", name: "Someday", isDone: true },
    { type: "column.moved", name: "Someday" },
    {
      type: "column.deleted",
      name: "To do",
      cards: [
        { number: 1, title: "One" },
        { number: 2, title: "Two" },
      ],
    },
    { type: "board.renamed", from: "Servers", to: "Machines" },
    { type: "board.descriptions", isShown: false },
    { type: "board.deleted", cards: [{ number: 3, title: "Three" }] },
  ])
  const [last] = (await listActivity(projectId, { boardId })).entries
  expect(last).toMatchObject({ board: null, boardName: "Machines" })
})

it("records labels, members, renames and imports", async () => {
  const { projectId, boardId, news } = await setUp()
  await news()
  const { id: labelId } = await createLabel(OWNER, { projectId, name: "Hot", color: "red" })
  await updateLabel(OWNER, { labelId, name: "Cold", color: "blue" })
  await deleteLabel(OWNER, { labelId })
  await renameProject(OWNER, { projectId, name: "Lab" })
  await createInvite(OWNER, { projectId })
  const { token } = (await getInvite(projectId))!
  await joinProject(OTHER, { token })
  await joinProject(OTHER, { token })
  await setMemberRole(OWNER, { projectId, memberId: OTHER, role: "admin" })
  await setMemberRole(OWNER, { projectId, memberId: OTHER, role: "admin" })
  await deleteInvite(OWNER, { projectId })
  await removeMember(OWNER, { projectId, memberId: OTHER })
  const asFile = (transfer: Parameters<typeof writeFile>[0]) =>
    new File([new Uint8Array(writeFile(transfer, "full").bytes)], "export")
  await importBoard(OWNER, { projectId, file: asFile(await exportBoard(OWNER, boardId, "full")) })
  expect((await news()).map((event) => event.type)).toEqual([
    "label.created",
    "label.renamed",
    "label.recolored",
    "label.deleted",
    "project.renamed",
    "invite.created",
    "member.joined",
    "member.role",
    "invite.deleted",
    "member.removed",
    "board.imported",
  ])
  const file = asFile(await exportProject(OWNER, projectId, "full"))
  const { id } = await importProject(OWNER, { file })
  expect((await listActivity(id)).entries.map(({ event }) => event.type)).toEqual([
    "project.imported",
  ])
})

it("filters by person and kind, and goes back in pages", async () => {
  const { projectId, add } = await setUp()
  for (let i = 0; i < 60; i++) await add(`Card ${i}`)
  await db.insert(user).values({ id: "x", name: "x", email: "x@example.com" })
  const first = await listActivity(projectId)
  const second = await listActivity(projectId, { before: first.entries.at(-1)!.id })
  expect([first.entries.length, first.hasMore]).toEqual([50, true])
  expect([second.entries.length, second.hasMore]).toEqual([12, false])
  expect(second.entries.at(-1)!.event.type).toBe("project.created")

  const count = async (filter: { kind?: EventKind; actorId?: string }) =>
    (await listActivity(projectId, filter)).entries.length
  expect(await count({ kind: "deleted" })).toBe(0)
  expect(await count({ kind: "created" })).toBe(50)
  expect(await count({ actorId: OTHER })).toBe(0)
  expect(typesOfKind("deleted")).toContain("card.deleted")
})

it("records nothing when a change is refused, and goes with its project", async () => {
  const { projectId, add, news } = await setUp()
  const { id: cardId } = await add("Mine")
  await news()
  await expect(deleteCard(OTHER, { cardId })).rejects.toThrow("not found")
  await createLabel(OWNER, { projectId, name: "Hot", color: "red" })
  const again = createLabel(OWNER, { projectId, name: "hot", color: "red" })
  await expect(again).rejects.toThrow("already has a label")
  expect(await news()).toEqual([{ type: "label.created", name: "Hot" }])
  await deleteProject(OWNER, { projectId })
  expect((await listActivity(projectId)).entries).toEqual([])
})
