import { asc, eq, type SQL } from "drizzle-orm"
import type { Transaction } from "@/db"
import { boardColumn, card } from "@/db/schema"
import type { LostCard } from "./events"

/** The cards that go when their column or board does. Ask before deleting it. */
export async function lostCards(tx: Transaction, where: SQL): Promise<LostCard[]> {
  return tx
    .select({ number: card.number, title: card.title })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .where(where)
    .orderBy(asc(card.number))
}
