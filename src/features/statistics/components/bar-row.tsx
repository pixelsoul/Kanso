import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type BarRowProps = {
  label: ReactNode
  /** Shown at the end of the row, such as a number of cards. */
  value: ReactNode
  /** How much of the bar is filled, from 0 to 1. */
  share: number
  color?: string
}

/** A named bar. Put these in a `ul`. */
export function BarRow({ label, value, share, color = "bg-primary" }: BarRowProps) {
  return (
    <li className="grid grid-cols-1 gap-2">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="flex min-w-0 items-center gap-2.5">{label}</span>
        <span className="flex shrink-0 items-center gap-3">{value}</span>
      </div>
      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-r-full", color)} style={{ width: `${share * 100}%` }} />
      </div>
    </li>
  )
}

/** The part each number is of the highest one. */
export function toShares(counts: number[]) {
  const highest = Math.max(1, ...counts)
  return counts.map((count) => count / highest)
}
