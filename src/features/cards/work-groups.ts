import { differenceInCalendarDays, parseISO } from "date-fns"

const WEEK_DAYS = 7

type HasDueDate = { dueDate: string | null }

/** In the order they are shown. A card goes into the first group it fits. */
const GROUPS: { name: string; fits: (daysLeft: number | null) => boolean }[] = [
  { name: "Overdue", fits: (daysLeft) => daysLeft !== null && daysLeft < 0 },
  { name: "Today", fits: (daysLeft) => daysLeft === 0 },
  { name: "Next 7 days", fits: (daysLeft) => daysLeft !== null && daysLeft <= WEEK_DAYS },
  { name: "Later", fits: (daysLeft) => daysLeft !== null },
  { name: "No due date", fits: () => true },
]

/** Splits unfinished cards by when they are due, leaving out empty groups. `today` is like 2027-01-31. */
export function groupByUrgency<T extends HasDueDate>(cards: T[], today: string) {
  const groups = GROUPS.map(({ name }) => ({ name, cards: [] as T[] }))
  for (const card of cards) {
    const daysLeft = card.dueDate
      ? differenceInCalendarDays(parseISO(card.dueDate), parseISO(today))
      : null
    const index = GROUPS.findIndex(({ fits }) => fits(daysLeft))
    groups[index].cards.push(card)
  }
  return groups.filter((group) => group.cards.length > 0)
}
