"use client"

import { useToday } from "@/hooks/use-today"
import type { CardListItem } from "../queries"
import { groupByUrgency } from "../work-groups"
import { CardLink } from "./card-link"

/** The user's own unfinished cards, the most urgent first. */
export function YourWork({ cards }: { cards: CardListItem[] }) {
  const today = useToday()
  const groups = today ? groupByUrgency(cards, today) : []

  return (
    <section aria-labelledby="your-work" className="grid grid-cols-1 gap-8">
      <h2 id="your-work" className="text-lg font-semibold">
        Your work
      </h2>
      {cards.length === 0 && (
        <p className="text-muted-foreground">
          All clear. Cards assigned to you will show up here.
        </p>
      )}
      {groups.map((group) => (
        <WorkGroup key={group.name} {...group} />
      ))}
    </section>
  )
}

function WorkGroup({ name, cards }: { name: string; cards: CardListItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-3">
      <h3 className="flex justify-between text-sm font-medium text-muted-foreground">
        {name} <span>{cards.length}</span>
      </h3>
      <ul className="grid grid-cols-1 gap-3">
        {cards.map((card) => (
          <li key={card.id}>
            <CardLink card={card} />
          </li>
        ))}
      </ul>
    </div>
  )
}
