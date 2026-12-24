"use client"

import { parseISO } from "date-fns"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToday } from "@/hooks/use-today"
import { isDueWithin } from "../due-date"
import type { CardListItem } from "../queries"
import { CardLink } from "./card-link"

const SOON_DAYS = 7

/** The user's own unfinished cards. */
export function YourWork({ cards }: { cards: CardListItem[] }) {
  const today = useToday()
  const dueSoon = cards.filter(
    ({ dueDate }) => today && dueDate && isDueWithin(dueDate, SOON_DAYS, parseISO(today)),
  )

  return (
    <section aria-labelledby="your-work" className="rounded-2xl border bg-card p-6 sm:p-8">
      <Tabs defaultValue="due-soon" className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="your-work" className="text-lg font-semibold">
            Your work
          </h2>
          <TabsList>
            <TabsTrigger value="due-soon">Due soon</TabsTrigger>
            <TabsTrigger value="assigned">Assigned</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="due-soon">
          <CardLinks
            cards={dueSoon}
            emptyText={`Nothing assigned to you is due in the next ${SOON_DAYS} days.`}
          />
        </TabsContent>
        <TabsContent value="assigned">
          <CardLinks cards={cards} emptyText="Nothing is assigned to you." />
        </TabsContent>
      </Tabs>
    </section>
  )
}

function CardLinks({ cards, emptyText }: { cards: CardListItem[]; emptyText: string }) {
  if (cards.length === 0) return <p className="text-muted-foreground">{emptyText}</p>
  return (
    <ul className="-mx-3 grid max-h-72 grid-cols-1 gap-1 overflow-y-auto">
      {cards.map((card) => (
        <li key={card.id}>
          <CardLink card={card} />
        </li>
      ))}
    </ul>
  )
}
