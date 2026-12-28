import { bigint, boolean, index, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import type { ActivityEvent } from "@/features/activity/events"
import { user } from "./auth"
import { project } from "./kanban"

/**
 * Who did what in a project. It is only ever added to. Boards and cards are not foreign keys, so
 * what happened to them can still be found after they are deleted.
 */
export const activity = pgTable(
  "activity",
  {
    /** Counts up, so it is also the order in which things happened. */
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    projectId: uuid()
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    actorId: text().references(() => user.id, { onDelete: "set null" }),
    /** The app that did it for them, if it wasn't they themselves. */
    via: text(),
    /** Whether a rule of the board did it. */
    isAutomatic: boolean().notNull().default(false),
    boardId: uuid(),
    boardName: text(),
    cardId: uuid(),
    cardNumber: integer(),
    cardTitle: text(),
    event: jsonb().$type<ActivityEvent>().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index().on(table.projectId, table.id),
    index().on(table.boardId, table.id),
    index().on(table.cardId, table.id),
  ],
)
