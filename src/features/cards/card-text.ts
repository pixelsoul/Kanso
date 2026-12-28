import { or, sql } from "drizzle-orm"
import { card, project } from "@/db/schema"

/** Such as SHOP-12. The query must join the card's project. */
export const cardCode = sql<string>`${project.key} || '-' || ${card.number}`

/** In the title or description, or as the whole code. The query must join the card's project. */
export const containsText = (text: string) =>
  or(
    sql`strpos(lower(${card.title}), lower(${text})) > 0`,
    sql`strpos(lower(${card.description}), lower(${text})) > 0`,
    sql`lower(${cardCode}) = lower(${text})`,
  )
