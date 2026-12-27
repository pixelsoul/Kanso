"use client"

import { format, isThisYear } from "date-fns"
import { CircleCheck } from "lucide-react"
import { useToday } from "@/hooks/use-today"
import { cn } from "@/lib/utils"

type DoneBadgeProps = {
  /** Unknown for cards that were finished before this was kept. */
  doneAt: Date | null
  className?: string
}

/** Says that a card is finished, and when. */
export function DoneBadge({ doneAt, className }: DoneBadgeProps) {
  // The server's time zone may differ, so the time waits for the browser.
  const isInBrowser = useToday() !== null
  return (
    <span className={cn("flex items-center gap-1.5", className)}>
      <CircleCheck aria-hidden className="size-4 shrink-0 text-green-600 dark:text-green-500" />
      Done
      {doneAt && isInBrowser && (
        <time dateTime={doneAt.toISOString()}>
          {format(doneAt, isThisYear(doneAt) ? "MMM d, p" : "MMM d, yyyy, p")}
        </time>
      )}
    </span>
  )
}
