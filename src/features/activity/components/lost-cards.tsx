import type { LostCard } from "../events"

type LostCardsProps = { cards: LostCard[]; projectKey: string }

/** The cards that were deleted along with their column or board. */
export function LostCards({ cards, projectKey }: LostCardsProps) {
  if (cards.length === 0) return null
  return (
    <details className="text-sm text-muted-foreground">
      <summary className="w-fit cursor-pointer hover:text-foreground">
        {cards.length === 1
          ? "1 card was deleted with it"
          : `${cards.length} cards were deleted with it`}
      </summary>
      <ul className="mt-2 grid gap-1.5 border-l pl-4">
        {cards.map((card) => (
          <li key={card.number} className="break-words">
            {projectKey}-{card.number} {card.title}
          </li>
        ))}
      </ul>
    </details>
  )
}
