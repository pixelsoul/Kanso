import type { ReactNode } from "react"
import type { Summary } from "../summary"

type StatTilesProps = {
  summary: Summary
  /** The period to compare with, such as "the 30 days before". */
  before: string
}

export function StatTiles({ summary, before }: StatTilesProps) {
  const { total, open, done, overdue, finished, finishedBefore, daysToFinish } = summary
  const percentDone = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
      <StatTile label="Open cards" value={open}>
        {done} of {total} done ({percentDone}%)
      </StatTile>
      <StatTile label="Overdue" value={overdue.length}>
        {overdue.length > 0 ? "Open cards past their due date" : "Nothing is late"}
      </StatTile>
      <StatTile label="Finished" value={finished}>
        {compare(finished - finishedBefore)} {before}
      </StatTile>
      <StatTile
        label="Typical time to finish"
        value={daysToFinish === null ? "–" : describeDays(daysToFinish)}
      >
        {daysToFinish === null ? "No cards finished in this period" : "From created to done"}
      </StatTile>
    </dl>
  )
}

type StatTileProps = { label: string; value: ReactNode; children: ReactNode }

function StatTile({ label, value, children }: StatTileProps) {
  return (
    <div className="grid content-start gap-2 rounded-2xl border bg-card p-4 sm:p-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold sm:text-3xl">{value}</dd>
      <dd className="text-sm text-muted-foreground">{children}</dd>
    </div>
  )
}

function compare(difference: number) {
  if (difference === 0) return "The same as"
  return `${Math.abs(difference)} ${difference > 0 ? "more" : "fewer"} than`
}

function describeDays(days: number) {
  if (days < 1) {
    const hours = Math.round(days * 24)
    return hours < 1 ? "Under an hour" : `${hours} ${hours === 1 ? "hour" : "hours"}`
  }
  const rounded = Math.round(days)
  return `${rounded} ${rounded === 1 ? "day" : "days"}`
}
