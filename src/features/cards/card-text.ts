import { or, sql, type AnyColumn } from "drizzle-orm"
import { card, project } from "@/db/schema"
import { MARKUP, toSearchText } from "@/features/rich-text/search-text"

/** Such as SHOP-12. The query must join the card's project. */
export const cardCode = sql<string>`${project.key} || '-' || ${card.number}`

/** In the title or description, or as the whole code. The query must join the card's project. */
export const containsText = (text: string) =>
  or(
    contains(card.title, text),
    contains(card.description, text),
    sql`lower(${cardCode}) = lower(${text})`,
  )

/** Like `includesText`, but in the database. */
export function contains(column: AnyColumn, text: string) {
  const words = toSearchText(text)
  if (!words) return sql`strpos(${column}, ${text}) > 0`
  return sql`strpos(translate(lower(${column}), ${MARKUP}, ''), ${words}) > 0`
}
