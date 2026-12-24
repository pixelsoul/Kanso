import { APP_NAME } from "@/lib/app"
import { buildCalendar } from "./ics"
import { findFeedOwner, listUnfinishedDueCards, type DueCard } from "./queries"
import { cardUrl } from "./urls"

const toEvent = (card: DueCard) => ({
  id: card.id,
  day: card.dueDate,
  title: card.title,
  description: `${card.projectKey}-${card.number} · ${card.projectName} / ${card.boardName}`,
  url: cardUrl(card.boardId, card.id),
  updatedAt: card.updatedAt,
})

/** The calendar file for a feed link, or null when the link isn't valid (any more). */
export async function getFeed(token: string): Promise<string | null> {
  const userId = await findFeedOwner(token)
  if (!userId) return null
  const cards = await listUnfinishedDueCards(userId)
  return buildCalendar(APP_NAME, cards.map(toEvent))
}
