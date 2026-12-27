"use client"

import { format, isThisYear } from "date-fns"
import { useToday } from "@/hooks/use-today"

/** A date and time in the reader's time zone, such as Dec 24, 2:45 PM. */
export function LocalTime({ date }: { date: Date }) {
  // The server's time zone may differ, so the text waits for the browser.
  const isInBrowser = useToday() !== null
  if (!isInBrowser) return null
  return (
    <time dateTime={date.toISOString()}>
      {format(date, isThisYear(date) ? "MMM d, p" : "MMM d, yyyy, p")}
    </time>
  )
}
