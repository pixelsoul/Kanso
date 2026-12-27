"use client"

import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { useToday } from "@/hooks/use-today"
import { calendarPath } from "../month"

export function CalendarNav({ previous, next }: { previous: string; next: string }) {
  const today = useToday()
  return (
    <nav aria-label="Month" className="flex items-center gap-1">
      <Hint text="Previous month">
        <Button variant="ghost" size="icon" asChild>
          <Link href={calendarPath(previous)} aria-label="Previous month">
            <ChevronLeft />
          </Link>
        </Button>
      </Hint>
      <Button variant="outline" asChild>
        <Link href={today ? calendarPath(today.slice(0, 7)) : "/calendar"}>Today</Link>
      </Button>
      <Hint text="Next month">
        <Button variant="ghost" size="icon" asChild>
          <Link href={calendarPath(next)} aria-label="Next month">
            <ChevronRight />
          </Link>
        </Button>
      </Hint>
    </nav>
  )
}
