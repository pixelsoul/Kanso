import type { LostCard } from "../events"

type LostCardsProps = { cards: LostCard[]; projectKey: string; isArchived: boolean }

/** The cards that were deleted along with their column or board, or archived together. */
export function LostCards({ cards, projectKey, isArchived }: LostCardsProps) {
  if (cards.length === 0) return null
  const count = cards.length === 1 ? "1 card" : `${cards.length} cards`
  const verb = cards.length === 1 ? "was" : "were"
  return (
    <details className="text-sm text-muted-foreground">
      <summary className="w-fit cursor-pointer hover:text-foreground">
        {isArchived ? count : `${count} ${verb} deleted with it`}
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
