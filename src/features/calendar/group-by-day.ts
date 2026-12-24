import type { DueCard } from "./queries"

/** Keeps the order of the cards, so sorted cards give sorted days. */
export function groupByDay(cards: DueCard[]): Map<string, DueCard[]> {
  const byDay = new Map<string, DueCard[]>()
  for (const card of cards) {
    const sameDay = byDay.get(card.dueDate)
    if (sameDay) sameDay.push(card)
    else byDay.set(card.dueDate, [card])
  }
  return byDay
}
