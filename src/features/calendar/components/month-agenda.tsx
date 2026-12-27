import type { DueCard } from "../queries"
import { DayLabel } from "./day-label"
import { DueCardLink } from "./due-card-link"

type MonthAgendaProps = { month: string; cardsByDay: Map<string, DueCard[]> }

/** The month as a list of the days that have cards, for phones. */
export function MonthAgenda({ month, cardsByDay }: MonthAgendaProps) {
  const days = [...cardsByDay].filter(([day]) => day.startsWith(month))
  if (days.length === 0) return <p className="text-muted-foreground">Nothing is due this month.</p>

  return (
    <ol className="grid gap-7">
      {days.map(([day, cards]) => (
        <li key={day} className="@container grid gap-2.5">
          <DayLabel day={day} pattern="EEE, MMM d" className="-ml-1.5 text-sm" />
          {cards.map((card) => (
            <DueCardLink key={card.id} card={card} />
          ))}
        </li>
      ))}
    </ol>
  )
}
