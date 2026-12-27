import { sql } from "drizzle-orm"
import { boolean, jsonb, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core"
import type { BoardSetup } from "@/features/templates/board-setup"
import { user } from "./auth"
import { id, timestamps } from "./shared"

/** How someone likes their boards set up. A copy, so it doesn't follow the board it came from. */
export const boardTemplate = pgTable(
  "board_template",
  {
    id: id(),
    ownerId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text().notNull(),
    /** Whether everyone on this server can use it. Only its owner can change it. */
    isShared: boolean().notNull().default(false),
    setup: jsonb().$type<BoardSetup>().notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("board_template_owner_name_unique").on(table.ownerId, sql`lower(${table.name})`),
  ],
)
