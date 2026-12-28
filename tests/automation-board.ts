import { asc, eq } from "drizzle-orm"
import { vi } from "vitest"
import { db } from "@/db"
import {
  boardColumn,
  card,
  emailOutbox,
  emailSettings,
  project,
  serverAdmin,
  serverSettings,
  user,
} from "@/db/schema"
import {
  createAutomationSchema,
  type Action,
  type Condition,
  type Trigger,
} from "@/features/automations/schemas"
import { createAutomation } from "@/features/automations/service"
import { createBoard } from "@/features/boards/service"
import { createCard, moveCard } from "@/features/cards/service"
import { createLabel } from "@/features/labels/service"
import { addMember } from "@/features/members/add-member"
import { createProject } from "@/features/projects/service"
import { updateServerSettings } from "@/features/server-settings/service"

// What the tests of automations share. They mock "@/db" themselves.

export const [ANNA, BEN, EVE] = ["Anna", "Ben", "Eve"]

/** Starts with nothing but these people, at noon on June 10, 2026. */
export async function resetUsers() {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T12:00:00Z") })
  for (const table of [project, serverSettings, emailSettings, emailOutbox, user]) {
    await db.delete(table)
  }
  await db
    .insert(user)
    .values([ANNA, BEN, EVE].map((id) => ({ id, name: id, email: `${id}@example.com` })))
  await db.insert(serverAdmin).values({ userId: ANNA })
  await updateServerSettings(ANNA, { timeZone: "UTC", assignCardsToCreator: false })
}

/** A board of Anna and Ben. Eve has nothing to do with it. */
export async function setUp() {
  const { id: projectId } = await createProject(ANNA, { name: "Shop", key: "SHOP" })
  await db.transaction((tx) => addMember(tx, { projectId, userId: BEN, role: "member" }))
  const { id: boardId } = await createBoard(ANNA, { projectId, name: "Work" })
  const [todo, doing, done] = await db.query.boardColumn.findMany({
    where: eq(boardColumn.boardId, boardId),
    orderBy: asc(boardColumn.position),
  })
  const bug = await createLabel(ANNA, { projectId, name: "Bug", color: "red" })
  const whenIf = (trigger: Trigger, conditions: Condition[], ...actions: Action[]) =>
    createAutomation(ANNA, createAutomationSchema.parse({ boardId, trigger, conditions, actions }))
  const when = (trigger: Trigger, ...actions: Action[]) => whenIf(trigger, [], ...actions)
  const add = async (more = {}) =>
    (await createCard(ANNA, { columnId: todo.id, title: "Card", ...more })).id
  const move = (cardId: string, columnId: string, who = ANNA) =>
    moveCard(who, { cardId, columnId, beforeCardId: null })
  return { projectId, boardId, todo, doing, done, bug, when, whenIf, add, move }
}

export const read = (cardId: string) =>
  db.query.card.findFirst({ where: eq(card.id, cardId), with: { cardLabels: true } })
