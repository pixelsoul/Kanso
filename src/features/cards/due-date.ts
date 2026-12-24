import { differenceInCalendarDays, format, parseISO } from "date-fns"

export type DueStatus = "done" | "overdue" | "soon" | "later"

const SOON_DAYS = 2

/** `dueDate` is a plain day like 2027-01-31, so it means the same day in every time zone. */
export function describeDueDate(dueDate: string, isDone: boolean, now = new Date()) {
  const date = parseISO(dueDate)
  const daysLeft = differenceInCalendarDays(date, now)
  const isThisYear = date.getFullYear() === now.getFullYear()
  return {
    text: format(date, isThisYear ? "MMM d" : "MMM d, yyyy"),
    status: getStatus(daysLeft, isDone),
  }
}

/** Also true for days that have passed. */
export const isDueWithin = (dueDate: string, days: number, now: Date) =>
  differenceInCalendarDays(parseISO(dueDate), now) <= days

function getStatus(daysLeft: number, isDone: boolean): DueStatus {
  if (isDone) return "done"
  if (daysLeft < 0) return "overdue"
  return daysLeft <= SOON_DAYS ? "soon" : "later"
}
