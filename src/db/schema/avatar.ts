import { customType, pgTable, text, uuid } from "drizzle-orm/pg-core"
import type { LabelColor } from "@/features/labels/colors"
import { user } from "./auth"
import { timestamps } from "./shared"

const bytea = customType<{ data: Uint8Array }>({ dataType: () => "bytea" })

/** Only exists for people who changed something. Select columns by name: photos are large. */
export const avatar = pgTable("avatar", {
  userId: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  color: text().$type<LabelColor>(),
  photo: bytea(),
  /** Part of the photo's address, and new for every photo, so browsers can keep each one. */
  photoId: uuid().unique(),
  ...timestamps,
})
