import { boolean, date, index, jsonb, pgTable, primaryKey, uuid } from "drizzle-orm/pg-core"
import type { Action, Condition, Trigger } from "@/features/automations/schemas"
import { board, card } from "./kanban"
import { id, timestamps } from "./shared"

/**
 * Something a board does by itself. The ids in a rule are not foreign keys: a rule
 * whose column, label or member is gone stays, so people can see and repair it.
 */
export const automation = pgTable(
  "automation",
  {
    id: id(),
    boardId: uuid()
      .notNull()
      .references(() => board.id, { onDelete: "cascade" }),
    trigger: jsonb().$type<Trigger>().notNull(),
    /** All must be met for it to run. */
    conditions: jsonb().$type<Condition[]>().notNull().default([]),
    actions: jsonb().$type<Action[]>().notNull(),
    isOn: boolean().notNull().default(true),
    /** Rules about due dates leave out the days before this one, such as those before they existed. */
    activeFrom: date({ mode: "string" }).notNull(),
    ...timestamps,
  },
  (table) => [index().on(table.boardId)],
)

/**
 * For which days a rule about time ran already, so it does so once for each: the due date of the
 * card, or the day it was finished.
 */
export const automationRun = pgTable(
  "automation_run",
  {
    automationId: uuid()
      .notNull()
      .references(() => automation.id, { onDelete: "cascade" }),
    cardId: uuid()
      .notNull()
      .references(() => card.id, { onDelete: "cascade" }),
    dueDate: date({ mode: "string" }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.automationId, table.cardId, table.dueDate] }),
    index().on(table.cardId),
  ],
)
