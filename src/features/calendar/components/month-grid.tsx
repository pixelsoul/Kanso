import { format, parseISO } from "date-fns"
import { cn } from "@/lib/utils"
import type { DueCard } from "../queries"
import { DayCards } from "./day-cards"
import { DayLabel } from "./day-label"

type MonthGridProps = { month: string; days: string[]; cardsByDay: Map<string, DueCard[]> }

/**
 * The month as weeks, for screens wide enough to read card titles in seven columns. The weeks share
 * the height there is, and one with more cards grows to fit them.
 */
export function MonthGrid({ month, days, cardsByDay }: MonthGridProps) {
  return (
    <div className="flex grow flex-col overflow-hidden rounded-xl border">
      <div
        aria-hidden
        className="grid grid-cols-7 border-b bg-muted/50 text-sm font-medium text-muted-foreground"
      >
        {days.slice(0, 7).map((day) => (
          <span key={day} className="px-4 py-3">
            {format(parseISO(day), "EEE")}
          </span>
        ))}
      </div>
      <ol className="-mb-px -ml-px grid grow auto-rows-[minmax(8.5rem,auto)] grid-cols-7">
        {days.map((day) => (
          <li
            key={day}
            className={cn(
              "@container flex min-w-0 flex-col gap-2 border-b border-l p-1.5 lg:p-2.5",
              !day.startsWith(month) && "bg-muted/30 text-muted-foreground",
            )}
          >
            <DayLabel
              day={day}
              pattern="d"
              className="flex size-7 items-center justify-center px-0 text-sm"
            />
            <DayCards day={day} cards={cardsByDay.get(day) ?? []} />
          </li>
        ))}
      </ol>
    </div>
  )
}
