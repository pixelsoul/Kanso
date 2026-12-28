import { asc, eq } from "drizzle-orm"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { db } from "@/db"
import {
  automation,
  boardColumn,
  card,
  emailOutbox,
  emailSettings,
  project,
  serverAdmin,
  serverSettings,
  subtask,
  user,
} from "@/db/schema"
import { listActivity } from "@/features/activity/queries"
import { describeRule, isBroken } from "@/features/automations/describe"
import { getRuleOptions, listAutomations } from "@/features/automations/queries"
import { runDueAutomations } from "@/features/automations/run-due"
import { createAutomationSchema, type Action, type Trigger } from "@/features/automations/schemas"
import {
  createAutomation,
  deleteAutomation,
  switchAutomation,
  updateAutomation,
} from "@/features/automations/service"
import { createBoard } from "@/features/boards/service"
import { createCard, moveCard, updateCard } from "@/features/cards/service"
import { createLabel, deleteLabel, setCardLabel } from "@/features/labels/service"
import { addMember } from "@/features/members/add-member"
import { removeMember } from "@/features/members/service"
import { createProject } from "@/features/projects/service"
import { updateServerSettingsSchema } from "@/features/server-settings/schemas"
import { updateServerSettings } from "@/features/server-settings/service"

vi.mock("@/db", async () => {
  const { createTestDatabase } = await import("./database")
  return { db: await createTestDatabase() }
})
vi.mock("@/lib/env", () => ({
  env: { APP_URL: "http://kanban.test", UPLOADS_DIR: "unused", MAX_UPLOAD_MB: 1 },
}))

const [ANNA, BEN, EVE] = ["Anna", "Ben", "Eve"]

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T12:00:00Z") })
  for (const table of [project, serverSettings, emailSettings, emailOutbox, user]) {
    await db.delete(table)
  }
  await db
    .insert(user)
    .values([ANNA, BEN, EVE].map((id) => ({ id, name: id, email: `${id}@example.com` })))
  await db.insert(serverAdmin).values({ userId: ANNA })
  await updateServerSettings(ANNA, { timeZone: "UTC", assignCardsToCreator: false })
})
afterEach(() => void vi.useRealTimers())

async function setUp() {
  const { id: projectId } = await createProject(ANNA, { name: "Shop", key: "SHOP" })
  await db.transaction((tx) => addMember(tx, { projectId, userId: BEN, role: "member" }))
  const { id: boardId } = await createBoard(ANNA, { projectId, name: "Work" })
  const [todo, doing, done] = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, boardId),
    orderBy: asc(boardColumn.position),
  })
  const bug = await createLabel(ANNA, { projectId, name: "Bug", color: "red" })
  const when = (trigger: Trigger, ...actions: Action[]) =>
    createAutomation(ANNA, createAutomationSchema.parse({ boardId, trigger, actions }))
  const add = async (more = {}) =>
    (await createCard(ANNA, { columnId: todo.id, title: "Card", ...more })).id
  const move = (cardId: string, columnId: string, who = ANNA) =>
    moveCard(who, { cardId, columnId, beforeCardId: null })
  return { projectId, boardId, todo, doing, done, bug, when, add, move }
}

const read = (cardId: string) =>
  db.query.card.findFirst({ where: eq(card.id, cardId), with: { cardLabels: true } })

it("does all steps when a card moves, and says a rule did it", async () => {
  const { projectId, doing, bug, when, add, move } = await setUp()
  await when(
    { type: "moved", columnId: doing.id },
    { type: "assignActor" },
    { type: "priority", priority: "high" },
    { type: "addLabel", labelId: bug.id },
    { type: "setDue", days: 3 },
    { type: "addSubtasks", titles: [" Look ", "Fix"] },
  )
  const cardId = await add()
  expect(await read(cardId)).toMatchObject({ assigneeId: null, priority: "none" })
  await move(cardId, doing.id, BEN)
  expect(await read(cardId)).toMatchObject({
    assigneeId: BEN,
    isNewToAssignee: false,
    priority: "high",
    dueDate: "2026-06-13",
    cardLabels: [{ labelId: bug.id }],
  })
  const titles = await db.select({ title: subtask.title }).from(subtask)
  expect(titles).toEqual([{ title: "Look" }, { title: "Fix" }])

  const { entries } = await listActivity(projectId, { cardId })
  const [created, moved, ...byRule] = entries.toReversed()
  expect([created.actorId, moved.actorId, moved.isAutomatic]).toEqual([ANNA, BEN, false])
  expect(byRule).toHaveLength(6)
  expect(byRule.every((entry) => entry.isAutomatic && entry.actorId === null)).toBe(true)
})

it("reacts to new cards, labels and finished cards", async () => {
  const { todo, doing, done, bug, when, add, move } = await setUp()
  await when({ type: "created", columnId: todo.id }, { type: "priority", priority: "low" })
  await when({ type: "labeled", labelId: bug.id }, { type: "move", columnId: doing.id })
  await when({ type: "finished" }, { type: "clearDue" }, { type: "unassign" })

  const plain = await add({ dueDate: "2026-07-01", assigneeId: BEN })
  expect(await read(plain)).toMatchObject({ priority: "low", columnId: todo.id })
  const elsewhere = await add({ columnId: doing.id })
  expect(await read(elsewhere)).toMatchObject({ priority: "none" })
  // Also a label it got while it was created.
  expect(await read(await add({ labelIds: [bug.id] }))).toMatchObject({ columnId: doing.id })

  await setCardLabel(ANNA, { cardId: plain, labelId: bug.id, attached: true })
  expect(await read(plain)).toMatchObject({ columnId: doing.id, dueDate: "2026-07-01" })
  await move(plain, done.id)
  expect(await read(plain)).toMatchObject({ dueDate: null, assigneeId: null })
})

it("never lets rules set off each other", async () => {
  const { todo, doing, when, add, move } = await setUp()
  await when({ type: "moved", columnId: doing.id }, { type: "move", columnId: todo.id })
  await when({ type: "moved", columnId: todo.id }, { type: "move", columnId: doing.id })
  const cardId = await add()
  await move(cardId, doing.id)
  expect(await read(cardId)).toMatchObject({ columnId: todo.id })
})

it("runs once for each due date, on the day itself", async () => {
  const { done, when, add } = await setUp()
  await when({ type: "due", daysBefore: 1 }, { type: "priority", priority: "urgent" })
  const cardId = await add({ dueDate: "2026-06-12" })
  const old = await add({ dueDate: "2026-06-01" })
  const finished = await add({ columnId: done.id, dueDate: "2026-06-12" })
  const priorities = () =>
    Promise.all([cardId, old, finished].map(async (id) => (await read(id))?.priority))

  await runDueAutomations()
  expect(await priorities()).toEqual(["none", "none", "none"])
  vi.setSystemTime(new Date("2026-06-11T00:01:00Z"))
  await runDueAutomations()
  expect(await priorities()).toEqual(["urgent", "none", "none"])

  // Changing it back stays that way, until it gets another date.
  await updateCard(ANNA, { cardId, priority: "low" })
  await runDueAutomations()
  expect(await priorities()).toEqual(["low", "none", "none"])
  await updateCard(ANNA, { cardId, dueDate: "2026-06-20" })
  // The server was off on the 19th.
  vi.setSystemTime(new Date("2026-06-21T09:00:00Z"))
  await runDueAutomations()
  expect(await priorities()).toEqual(["urgent", "none", "none"])
})

it("begins the day in the server's time zone", async () => {
  const { when, add } = await setUp()
  await updateServerSettings(ANNA, { timeZone: "America/Los_Angeles" })
  await when({ type: "due", daysBefore: 0 }, { type: "priority", priority: "urgent" })
  const cardId = await add({ dueDate: "2026-06-11" })
  vi.setSystemTime(new Date("2026-06-11T06:59:00Z"))
  await runDueAutomations()
  expect(await read(cardId)).toMatchObject({ priority: "none" })
  vi.setSystemTime(new Date("2026-06-11T07:01:00Z"))
  await runDueAutomations()
  expect(await read(cardId)).toMatchObject({ priority: "urgent" })
  expect(updateServerSettingsSchema.safeParse({ timeZone: "Mars/Base" }).success).toBe(false)
})

it("leaves out due dates from while it was off", async () => {
  const { boardId, when, add } = await setUp()
  await when({ type: "due", daysBefore: 0 }, { type: "priority", priority: "urgent" })
  const [{ id: automationId }] = await listAutomations(boardId)
  await switchAutomation(ANNA, { automationId, isOn: false })
  const cardId = await add({ dueDate: "2026-06-11" })
  vi.setSystemTime(new Date("2026-06-12T09:00:00Z"))
  await runDueAutomations()
  await switchAutomation(ANNA, { automationId, isOn: true })
  await runDueAutomations()
  expect(await read(cardId)).toMatchObject({ priority: "none" })
})

it("emails reminders and says that a rule assigned a card", async () => {
  const { doing, when, add, move } = await setUp()
  await db.insert(emailSettings).values({
    connection: { provider: "resend" },
    fromName: "Kanso",
    fromAddress: "kanso@example.com",
  })
  await when({ type: "due", daysBefore: 0 }, { type: "remind" })
  await when({ type: "moved", columnId: doing.id }, { type: "assign", userId: BEN })
  const cardId = await add({ dueDate: "2026-06-10" })
  await move(cardId, doing.id)
  await runDueAutomations()
  const emails = await db.select().from(emailOutbox).orderBy(asc(emailOutbox.id))
  expect(emails.map(({ userId, message }) => `${userId}: ${message.heading}`).sort()).toEqual([
    "Ben: An automation assigned SHOP-1 to you",
    "Ben: Reminder: SHOP-1 is due on June 10, 2026",
  ])
})

it("skips steps whose target is gone, and shows the rule as broken", async () => {
  const { projectId, boardId, bug, when, add } = await setUp()
  await when(
    { type: "created", columnId: null },
    { type: "addLabel", labelId: bug.id },
    { type: "assign", userId: BEN },
    { type: "priority", priority: "high" },
  )
  await deleteLabel(ANNA, { labelId: bug.id })
  await removeMember(ANNA, { projectId, memberId: BEN })
  expect(await read(await add())).toMatchObject({ priority: "high", assigneeId: null })
  const [rule] = await listAutomations(boardId)
  const options = await getRuleOptions({ id: boardId, projectId })
  expect(isBroken(rule, options)).toBe(true)
  expect(describeRule(rule, options)).toBe(
    "When a card is added, add a deleted label, assign it to a former member and set the priority to High",
  )
})

it("keeps what people did when a rule fails", async () => {
  const { doing, when, add, move } = await setUp()
  await when(
    { type: "moved", columnId: doing.id },
    { type: "priority", priority: "high" },
    { type: "clearDue" },
  )
  await db.update(automation).set({
    actions: [
      { type: "priority", priority: "high" },
      { type: "priority", priority: "unknown" as "high" },
    ],
  })
  const log = vi.spyOn(console, "error").mockImplementation(() => {})
  const cardId = await add()
  await move(cardId, doing.id)
  expect(await read(cardId)).toMatchObject({ columnId: doing.id, priority: "none" })
  expect(log).toHaveBeenCalledOnce()
  log.mockRestore()
})

it("lets only members manage rules that fit the board", async () => {
  const { projectId, boardId, when } = await setUp()
  const other = await setUp()
  const rule = {
    trigger: { type: "finished" } as const,
    actions: [{ type: "clearDue" } as const],
  }
  await expect(createAutomation(EVE, { boardId, ...rule })).rejects.toThrow("Board not found")
  await expect(
    when({ type: "moved", columnId: other.doing.id }, { type: "clearDue" }),
  ).rejects.toThrow("is gone")
  await expect(when(rule.trigger, { type: "assign", userId: EVE })).rejects.toThrow("is gone")
  await expect(when({ type: "due", daysBefore: 0 }, { type: "assignActor" })).rejects.toThrow(
    "Nobody",
  )

  await when(rule.trigger, ...rule.actions)
  const [{ id: automationId }] = await listAutomations(boardId)
  for (const attempt of [
    updateAutomation(EVE, { automationId, ...rule }),
    switchAutomation(EVE, { automationId, isOn: false }),
    deleteAutomation(EVE, { automationId }),
  ]) {
    await expect(attempt).rejects.toThrow("Automation not found")
  }
  await updateAutomation(BEN, { automationId, ...rule, actions: [{ type: "unassign" }] })
  await switchAutomation(BEN, { automationId, isOn: false })
  await deleteAutomation(BEN, { automationId })
  expect(await listAutomations(boardId)).toEqual([])
  const { entries } = await listActivity(projectId)
  expect(entries.slice(0, 4).map(({ event }) => event)).toEqual([
    { type: "automation.deleted", rule: "When a card is finished, unassign it" },
    { type: "automation.switched", rule: "When a card is finished, unassign it", isOn: false },
    { type: "automation.changed", rule: "When a card is finished, unassign it" },
    { type: "automation.created", rule: "When a card is finished, remove the due date" },
  ])
})
