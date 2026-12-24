"use client"

import { format, parseISO } from "date-fns"
import { useToday } from "@/hooks/use-today"

/** Today written out, like Sunday, January 31. */
export function TodayDate() {
  const today = useToday()
  // The space keeps the line's height until the browser knows the date.
  return <>{today ? format(parseISO(today), "EEEE, MMMM d") : "\u00a0"}</>
}
