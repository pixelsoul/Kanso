import { sql } from "drizzle-orm"
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import type { Connection } from "@/features/email/connection"
import type { Message } from "@/features/email/message"
import { user } from "./auth"
import { project } from "./kanban"
import { timestamps } from "./shared"

/** How the server sends email. One row at most, and none until an admin sets it up. */
export const emailSettings = pgTable(
  "email_settings",
  {
    id: boolean().primaryKey().default(true),
    connection: jsonb().$type<Connection>().notNull(),
    /** The password or API key, encrypted. Null for mail servers that don't ask for one. */
    secret: text(),
    fromName: text().notNull(),
    fromAddress: text().notNull(),
    /** Admins can pause email without losing the rest. */
    isEnabled: boolean().notNull().default(true),
    ...timestamps,
  },
  (table) => [check("email_settings_one_row", sql`${table.id}`)],
)

/** Emails that still have to be sent. They are deleted once they are. */
export const emailOutbox = pgTable(
  "email_outbox",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** What it is about. People who left the project in the meantime don't get it. */
    projectId: uuid()
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    message: jsonb().$type<Message>().notNull(),
    attempts: integer().notNull().default(0),
    nextAttemptAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    /** Why the latest attempt failed. */
    error: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.nextAttemptAt)],
)
