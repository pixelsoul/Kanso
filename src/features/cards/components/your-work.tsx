import type { CardListItem } from "../queries"
import { groupByUrgency } from "../work-groups"
import { CardLink } from "./card-link"

type YourWorkProps = { cards: CardListItem[]; today: string; newIds: ReadonlySet<string> }

/** The user's own unfinished cards, the most urgent first. */
export function YourWork({ cards, today, newIds }: YourWorkProps) {
  if (cards.length === 0) {
    return (
      <p className="text-muted-foreground">All clear. Cards assigned to you will show up here.</p>
    )
  }
  return groupByUrgency(cards, today).map(({ name, cards }) => (
    <section key={name} aria-label={name} className="grid grid-cols-1 gap-3">
      <h3 className="flex justify-between text-sm font-medium text-muted-foreground">
        {name} <span>{cards.length}</span>
      </h3>
      <ul className="grid grid-cols-1 gap-3">
        {cards.map((card) => (
          <li key={card.id}>
            <CardLink card={card} isNew={newIds.has(card.id)} />
          </li>
        ))}
      </ul>
    </section>
  ))
}
