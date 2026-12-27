import type { DueCard } from "../queries"
import { DayMenu } from "./day-menu"
import { DueCardLink } from "./due-card-link"

/** Keeps the weeks a similar height, however busy a team gets. */
const MAX_SHOWN = 3

/** The first cards of a day in the month grid, and a way to see the others. */
export function DayCards({ day, cards }: { day: string; cards: DueCard[] }) {
  const hiddenCount = cards.length - MAX_SHOWN
  return (
    <>
      {cards.slice(0, MAX_SHOWN).map((card) => (
        <DueCardLink key={card.id} card={card} />
      ))}
      {hiddenCount > 0 && <DayMenu day={day} cards={cards} hiddenCount={hiddenCount} />}
    </>
  )
}
