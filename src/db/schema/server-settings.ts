import { sql } from "drizzle-orm"
import { boolean, check, pgTable, text } from "drizzle-orm/pg-core"
import { timestamps } from "./shared"

/** What server admins decided for everyone. One row at most, and none until something is changed. */
export const serverSettings = pgTable(
  "server_settings",
  {
    id: boolean().primaryKey().default(true),
    /** New cards go to the person creating them, unless they choose someone else or nobody. */
    assignCardsToCreator: boolean().notNull().default(true),
    /** Where the days of due dates begin and end, such as Europe/Amsterdam. */
    timeZone: text(),
    ...timestamps,
  },
  (table) => [check("server_settings_one_row", sql`${table.id}`)],
)
