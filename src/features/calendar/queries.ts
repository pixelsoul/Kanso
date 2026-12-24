import { eq, gte, isNotNull, lte, type SQL } from "drizzle-orm"
import { db } from "@/db"
import { boardColumn, calendarFeed, card } from "@/db/schema"
import { listCards } from "@/features/cards/queries"

async function selectDueCards(userId: string, ...conditions: SQL[]) {
  const cards = await listCards(userId, isNotNull(card.dueDate), ...conditions)
  return cards.map((found) => ({ ...found, dueDate: found.dueDate! }))
}

export const listCardsDueBetween = (userId: string, from: string, to: string) =>
  selectDueCards(userId, gte(card.dueDate, from), lte(card.dueDate, to))

export const listUnfinishedDueCards = (userId: string) =>
  selectDueCards(userId, eq(boardColumn.isDone, false))

export async function getFeedToken(userId: string) {
  const feed = await db.query.calendarFeed.findFirst({ where: eq(calendarFeed.userId, userId) })
  return feed?.token ?? null
}

export async function findFeedOwner(token: string) {
  const feed = await db.query.calendarFeed.findFirst({ where: eq(calendarFeed.token, token) })
  return feed?.userId ?? null
}

export type DueCard = Awaited<ReturnType<typeof selectDueCards>>[number]
