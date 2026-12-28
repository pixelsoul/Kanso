import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { user } from "./auth"
import { id, timestamps } from "./shared"

/** Lets an AI app act for someone, with the access that person has. */
export const accessKey = pgTable(
  "access_key",
  {
    id: id(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Which app it is for. The activity shows it with what is done with this key. */
    name: text().notNull(),
    /** The key itself is not kept, so it can't be read from the database. */
    keyHash: text().notNull().unique(),
    canWrite: boolean().notNull(),
    lastUsedAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (table) => [index().on(table.userId)],
)
