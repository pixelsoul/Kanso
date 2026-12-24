"use client"

import { format, parseISO } from "date-fns"
import { useToday } from "@/hooks/use-today"
import { cn } from "@/lib/utils"

type DayLabelProps = { day: string; pattern: string; className?: string }

/** A date written with a date-fns pattern, highlighted when it is today. */
export function DayLabel({ day, pattern, className }: DayLabelProps) {
  const isToday = useToday() === day
  return (
    <time
      dateTime={day}
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "w-fit rounded-full px-1.5 text-xs leading-5",
        className,
        isToday && "bg-primary font-medium text-primary-foreground",
      )}
    >
      {format(parseISO(day), pattern)}
    </time>
  )
}
