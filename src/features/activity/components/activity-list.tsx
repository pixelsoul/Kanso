"use client"

import { format, parseISO } from "date-fns"
import { useToday } from "@/hooks/use-today"
import type { ActivityEntry } from "../queries"
import { ActivityItem } from "./activity-item"

type ActivityListProps = { entries: ActivityEntry[]; projectKey: string }

/** Grouped by day in the reader's time zone, which only the browser knows. */
export function ActivityList({ entries, projectKey }: ActivityListProps) {
  const isInBrowser = useToday() !== null
  if (!isInBrowser) return <div className="h-screen" />

  return (
    <ol className="grid grid-cols-1 gap-10">
      {[...groupByDay(entries)].map(([day, entriesOfDay]) => (
        <li key={day} className="grid grid-cols-1 gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            {format(parseISO(day), "EEEE, MMMM d, yyyy")}
          </h2>
          <ol className="divide-y rounded-xl border">
            {entriesOfDay.map((entry) => (
              <ActivityItem key={entry.id} entry={entry} projectKey={projectKey} />
            ))}
          </ol>
        </li>
      ))}
    </ol>
  )
}

function groupByDay(entries: ActivityEntry[]) {
  const days = new Map<string, ActivityEntry[]>()
  for (const entry of entries) {
    const day = format(entry.createdAt, "yyyy-MM-dd")
    days.set(day, [...(days.get(day) ?? []), entry])
  }
  return days
}
