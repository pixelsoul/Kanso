import { asc, eq } from "drizzle-orm"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import { card, comment, emailOutbox, emailSettings, subtask } from "@/db/schema"
import { describeRule } from "@/features/automations/describe"
import { getRuleOptions, listAutomations } from "@/features/automations/queries"
import { runTimedAutomations } from "@/features/automations/run-timed"
import type { Condition, Trigger } from "@/features/automations/schemas"
import { createComment, deleteComment } from "@/features/cards/comment-service"
import { updateCard } from "@/features/cards/service"
import { createSubtask, updateSubtask } from "@/features/cards/subtask-service"
import { setCardLabel } from "@/features/labels/service"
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

const commentsOn = (cardId: string) =>
  db.query.comment.findMany({
    where: eq(comment.cardId, cardId),
    orderBy: asc(comment.createdAt),
  })

const subtasksOf = (cardId: string) =>
  db.query.subtask.findMany({
    where: eq(subtask.cardId, cardId),
    orderBy: asc(subtask.createdAt),
  })

it("reacts to each kind of trigger, and to nothing else", async () => {
  const { todo, doing, done, bug, when, add, move } = await setUp()
  // Each rule leaves a comment that names its trigger.
  const triggers: Trigger[] = [
    { type: "created", columnId: todo.id },
    { type: "moved", columnId: doing.id },
    { type: "entered", columnId: todo.id },
    { type: "left", columnId: todo.id },
    { type: "finished" },
    { type: "reopened" },
    { type: "labeled", labelId: bug.id },
    { type: "unlabeled", labelId: bug.id },
    { type: "prioritized" },
    { type: "reassigned" },
    { type: "commented" },
    { type: "subtasksDone" },
    { type: "rescheduled" },
  ]
  for (const trigger of triggers) await when(trigger, { type: "comment", body: trigger.type })

  const cardId = await add()
  const setOffBy = async (change: () => Promise<unknown>) => {
    await db.delete(comment)
    await change()
    const written = await commentsOn(cardId)
    return written.filter(({ isAutomatic }) => isAutomatic).map(({ body }) => body)
  }
  const label = (attached: boolean) => () =>
    setCardLabel(ANNA, { cardId, labelId: bug.id, attached })

  expect((await commentsOn(cardId)).map(({ body }) => body)).toEqual(["created", "entered"])
  expect(await setOffBy(() => move(cardId, todo.id))).toEqual([])
  expect(await setOffBy(() => move(cardId, doing.id))).toEqual(["moved", "left"])
  expect(await setOffBy(() => move(cardId, done.id))).toEqual(["finished"])
  expect(await setOffBy(() => move(cardId, todo.id))).toEqual(["entered", "reopened"])
  expect(await setOffBy(label(true))).toEqual(["labeled"])
  expect(await setOffBy(label(true))).toEqual([])
  expect(await setOffBy(label(false))).toEqual(["unlabeled"])
  expect(
    await setOffBy(() =>
      updateCard(ANNA, { cardId, title: "New", priority: "high", assigneeId: BEN }),
    ),
  ).toEqual(["prioritized", "reassigned"])
  expect(await setOffBy(() => updateCard(ANNA, { cardId, priority: "high" }))).toEqual([])
  expect(await setOffBy(() => updateCard(ANNA, { cardId, dueDate: "2026-07-01" }))).toEqual([
    "rescheduled",
  ])
  expect(await setOffBy(() => createComment(ANNA, { cardId, body: "Hi" }))).toEqual(["commented"])

  await createSubtask(ANNA, { cardId, title: "One" })
  await createSubtask(ANNA, { cardId, title: "Two" })
  const [one, two] = await subtasksOf(cardId)
  const check = (subtaskId: string, isDone: boolean) => () =>
    updateSubtask(ANNA, { subtaskId, isDone })
  expect(await setOffBy(check(one.id, true))).toEqual([])
  expect(await setOffBy(check(two.id, true))).toEqual(["subtasksDone"])
  expect(await setOffBy(check(two.id, true))).toEqual([])
  expect(await setOffBy(check(two.id, false))).toEqual([])
})

it("notices when a column gets too many cards", async () => {
  const { doing, when, add, move } = await setUp()
  await when(
    { type: "crowded", columnId: doing.id, count: 2 },
    { type: "priority", priority: "low" },
  )
  const [first, second, third] = [await add(), await add(), await add()]
  await move(first, doing.id)
  await move(second, doing.id)
  await move(third, doing.id)
  const fourth = await add({ columnId: doing.id })
  const priorities = await Promise.all(
    [first, second, third, fourth].map(async (id) => (await read(id))?.priority),
  )
  expect(priorities).toEqual(["none", "none", "low", "low"])
})

it("checks each kind of condition", async () => {
  const { todo, doing, bug, whenIf, add } = await setUp()
  const cardId = await add({
    labelIds: [bug.id],
    priority: "high",
    assigneeId: BEN,
    dueDate: "2026-06-12",
  })
  await createSubtask(ANNA, { cardId, title: "Open" })
  const late = await add({ dueDate: "2026-06-09" })

  const met: Condition[] = [
    { type: "column", is: true, columnId: todo.id },
    { type: "column", is: false, columnId: doing.id },
    { type: "label", is: true, labelId: bug.id },
    { type: "priority", is: true, priority: "high" },
    { type: "minPriority", priority: "medium" },
    { type: "assignee", is: true, userId: BEN },
    { type: "assignee", is: false, userId: null },
    { type: "hasDue", is: true },
    { type: "dueWithin", days: 2 },
    { type: "openSubtasks", is: true },
    { type: "actor", is: true, userId: ANNA },
    { type: "actor", is: false, userId: BEN },
  ]
  const unmet: Condition[] = [
    { type: "column", is: false, columnId: todo.id },
    { type: "label", is: false, labelId: bug.id },
    { type: "priority", is: false, priority: "high" },
    { type: "minPriority", priority: "urgent" },
    { type: "assignee", is: true, userId: ANNA },
    { type: "assignee", is: true, userId: null },
    { type: "hasDue", is: false },
    { type: "overdue" },
    { type: "dueWithin", days: 1 },
    { type: "openSubtasks", is: false },
    { type: "actor", is: true, userId: BEN },
  ]
  for (const [index, condition] of [...met, ...unmet].entries()) {
    await whenIf({ type: "commented" }, [condition], { type: "comment", body: `${index}` })
  }
  // All must be met, not just some.
  await whenIf({ type: "commented" }, [met[0], unmet[0]], { type: "comment", body: "some" })
  await whenIf({ type: "commented" }, met.slice(0, 10), { type: "comment", body: "all" })
  await whenIf(
    { type: "commented" },
    [{ type: "overdue" }, { type: "priority", is: true, priority: "none" }],
    { type: "comment", body: "late" },
  )
  const answersOn = async (id: string) => {
    await createComment(ANNA, { cardId: id, body: "Go" })
    return (await commentsOn(id)).slice(1).map(({ body }) => body)
  }
  expect(await answersOn(cardId)).toEqual([...met.map((_, index) => `${index}`), "all"])
  const onLate = await answersOn(late)
  expect(onLate).toContain("late")
  // Overdue is not "due soon".
  expect(onLate).not.toContain(`${met.findIndex(({ type }) => type === "dueWithin")}`)
})

it("decides which rules run before any of them changes the card", async () => {
  const { doing, whenIf, when, add, move } = await setUp()
  await when({ type: "moved", columnId: doing.id }, { type: "priority", priority: "high" })
  await whenIf(
    { type: "moved", columnId: doing.id },
    [{ type: "priority", is: true, priority: "high" }],
    { type: "assign", userId: BEN },
  )
  const cardId = await add()
  await move(cardId, doing.id)
  expect(await read(cardId)).toMatchObject({ priority: "high", assigneeId: null })
})

it("puts cards at the top or bottom of a column", async () => {
  const { todo, doing, bug, when, add } = await setUp()
  const order = async (columnId: string) =>
    (
      await db
        .select({ id: card.id })
        .from(card)
        .where(eq(card.columnId, columnId))
        .orderBy(asc(card.position))
    ).map(({ id }) => id)
  await when({ type: "labeled", labelId: bug.id }, { type: "reorder", place: "top" })
  await when({ type: "prioritized" }, { type: "move", columnId: doing.id, place: "top" })
  await when({ type: "reassigned" }, { type: "move", columnId: doing.id })
  const [a, b, c] = [await add(), await add(), await add()]
  await setCardLabel(ANNA, { cardId: c, labelId: bug.id, attached: true })
  expect(await order(todo.id)).toEqual([c, a, b])
  await updateCard(ANNA, { cardId: a, priority: "low" })
  await updateCard(ANNA, { cardId: b, priority: "low" })
  expect(await order(doing.id)).toEqual([b, a])
  // Without a place, a card that is there already stays where it is.
  await updateCard(ANNA, { cardId: b, assigneeId: BEN })
  expect(await order(doing.id)).toEqual([b, a])
  await updateCard(ANNA, { cardId: a, priority: "high" })
  expect(await order(doing.id)).toEqual([a, b])
})

it("moves due dates, finishes subtasks and writes comments anyone can delete", async () => {
  const { done, when, add, move } = await setUp()
  await when(
    { type: "finished" },
    { type: "shiftDue", days: 3, direction: "earlier" },
    { type: "finishSubtasks" },
    { type: "comment", body: " Well done " },
  )
  const cardId = await add({ dueDate: "2026-06-12" })
  await createSubtask(ANNA, { cardId, title: "One" })
  await move(cardId, done.id)
  expect(await read(cardId)).toMatchObject({ dueDate: "2026-06-09" })
  expect(await subtasksOf(cardId)).toMatchObject([{ isDone: true }])
  const [written] = await commentsOn(cardId)
  expect(written).toMatchObject({ body: "Well done", isAutomatic: true, authorId: null })
  await expect(deleteComment(EVE, { commentId: written.id })).rejects.toThrow("not found")
  await deleteComment(BEN, { commentId: written.id })
  expect(await commentsOn(cardId)).toEqual([])

  const plain = await add()
  await move(plain, done.id)
  expect(await read(plain)).toMatchObject({ dueDate: null })
})

it("emails whom a rule names, whoever has the card", async () => {
  const { doing, when, add, move } = await setUp()
  await db.insert(emailSettings).values({
    connection: { provider: "resend" },
    fromName: "Kanso",
    fromAddress: "kanso@example.com",
  })
  await when(
    { type: "moved", columnId: doing.id },
    { type: "email", userId: BEN, message: "Please test this" },
  )
  await move(await add(), doing.id, BEN)
  const emails = await db.select().from(emailOutbox)
  expect(emails).toMatchObject([
    {
      userId: BEN,
      message: { heading: "An automation has a message about SHOP-1", quote: "Please test this" },
    },
  ])
})

it("moves a due date once a day at most, in either direction", async () => {
  const { bug, whenIf, add } = await setUp()
  const due = (is: boolean, direction: "later" | "earlier") =>
    whenIf({ type: "due", daysBefore: 0 }, [{ type: "label", is, labelId: bug.id }], {
      type: "shiftDue",
      days: 1,
      direction,
    })
  await due(false, "later")
  await due(true, "earlier")
  const later = await add({ dueDate: "2026-06-12" })
  const earlier = await add({ dueDate: "2026-06-12", labelIds: [bug.id] })
  const dates = () => Promise.all([later, earlier].map(async (id) => (await read(id))?.dueDate))

  vi.setSystemTime(new Date("2026-06-12T09:00:00Z"))
  for (let round = 0; round < 3; round++) await runTimedAutomations()
  expect(await dates()).toEqual(["2026-06-13", "2026-06-11"])
  vi.setSystemTime(new Date("2026-06-13T09:00:00Z"))
  for (let round = 0; round < 3; round++) await runTimedAutomations()
  expect(await dates()).toEqual(["2026-06-14", "2026-06-11"])
})

it("says what a rule does in a sentence", async () => {
  const { projectId, boardId, doing, bug, whenIf } = await setUp()
  await whenIf(
    { type: "crowded", columnId: doing.id, count: 5 },
    [
      { type: "minPriority", priority: "high" },
      { type: "label", is: false, labelId: bug.id },
      { type: "actor", is: true, userId: BEN },
    ],
    { type: "move", columnId: doing.id, place: "top" },
    { type: "shiftDue", days: 1, direction: "later" },
    { type: "email", userId: ANNA, message: "Too\nbusy" },
  )
  const [rule] = await listAutomations(boardId)
  expect(describeRule(rule, await getRuleOptions({ id: boardId, projectId }))).toBe(
    `When a card brings ${doing.name} to more than 5 cards, if its priority is High or higher, ` +
      "it doesn’t have the label Bug and Ben did this, " +
      `move it to the top of ${doing.name}, move the due date 1 day later and email Anna “Too busy”`,
  )
  await expect(
    whenIf({ type: "due", daysBefore: 0 }, [{ type: "actor", is: true, userId: BEN }], {
      type: "clearDue",
    }),
  ).rejects.toThrow("happens by itself")
})
