import { format, parseISO } from "date-fns"
import { cn } from "@/lib/utils"
import type { DueCard } from "../queries"
import { DayLabel } from "./day-label"
import { DueCardLink } from "./due-card-link"

type MonthGridProps = { month: string; days: string[]; cardsByDay: Map<string, DueCard[]> }

/** The month as weeks, for screens wide enough to read card titles in seven columns. */
export function MonthGrid({ month, days, cardsByDay }: MonthGridProps) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div aria-hidden className="grid grid-cols-7 border-b bg-muted/50 text-xs text-muted-foreground">
        {days.slice(0, 7).map((day) => (
          <span key={day} className="px-3 py-2.5">
            {format(parseISO(day), "EEE")}
          </span>
        ))}
      </div>
      <ol className="-mb-px -ml-px grid grid-cols-7">
        {days.map((day) => (
          <li
            key={day}
            className={cn(
              "flex min-h-34 min-w-0 flex-col gap-1.5 border-b border-l p-2",
              !day.startsWith(month) && "bg-muted/30 text-muted-foreground",
            )}
          >
            <DayLabel day={day} pattern="d" />
            {cardsByDay.get(day)?.map((card) => (
              <DueCardLink key={card.id} card={card} />
            ))}
          </li>
        ))}
      </ol>
    </div>
  )
}
