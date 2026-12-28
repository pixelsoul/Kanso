import { and, eq, isNull } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { card } from "@/db/schema"
import { record } from "@/features/activity/record"
import { requireCard, requireColumn } from "@/features/projects/access"
import { lockCard, setArchived } from "./change-card"
import type { archiveColumnSchema, setCardArchivedSchema } from "./schemas"

export async function setCardArchived(
  userId: string,
  { cardId, isArchived }: z.output<typeof setCardArchivedSchema>,
) {
  await requireCard(userId, cardId)
  await db.transaction(async (tx) =>
    setArchived(tx, userId, await lockCard(tx, cardId), isArchived),
  )
}

/** Archives all cards in a column, as one entry in the activity. Returns how many there were. */
export async function archiveColumn(
  userId: string,
  { columnId }: z.output<typeof archiveColumnSchema>,
) {
  const { place, name } = await requireColumn(userId, columnId)
  return db.transaction(async (tx) => {
    const cards = await tx
      .update(card)
      .set({ archivedAt: new Date() })
      .where(and(eq(card.columnId, columnId), isNull(card.archivedAt)))
      .returning({ number: card.number, title: card.title })
    if (cards.length === 0) return 0
    cards.sort((a, b) => a.number - b.number)
    await record(tx, userId, place, { type: "column.archived", name, cards })
    return cards.length
  })
}
