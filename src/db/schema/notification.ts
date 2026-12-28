import { boolean, pgTable, primaryKey, text } from "drizzle-orm/pg-core"
import { NOTIFICATION_KINDS, NOTIFICATION_RULES } from "@/features/notifications/kinds"
import { user } from "./auth"
import { timestamps } from "./shared"

const kind = () => text({ enum: NOTIFICATION_KINDS }).notNull()

/** What server admins decided about a kind of notification. Without a row, its default applies. */
export const notificationRule = pgTable("notification_rule", {
  kind: kind().primaryKey(),
  rule: text({ enum: NOTIFICATION_RULES }).notNull(),
  ...timestamps,
})

/** What someone chose for themselves. Without a row, the admins' rule applies. */
export const notificationChoice = pgTable(
  "notification_choice",
  {
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: kind(),
    isOn: boolean().notNull(),
    ...timestamps,
  },
  (table) => [primaryKey({ columns: [table.userId, table.kind] })],
)
