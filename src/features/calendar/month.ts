import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  parseISO,
  startOfWeek,
} from "date-fns"

const MONTH_PATTERN = /^[12]\d{3}-(0[1-9]|1[0-2])$/

export const toDay = (date: Date) => format(date, "yyyy-MM-dd")
export const toMonth = (date: Date) => format(date, "yyyy-MM")
export const calendarPath = (month: string) => `/calendar?month=${month}`

/** Reads the month from the address, falling back to the current one when missing or malformed. */
export function parseMonth(value: unknown, now = new Date()): string {
  return typeof value === "string" && MONTH_PATTERN.test(value) ? value : toMonth(now)
}

/** Everything needed to show a month like 2027-01, as whole weeks of plain days. */
export function describeMonth(month: string) {
  const first = parseISO(`${month}-01`)
  const days = eachDayOfInterval({ start: startOfWeek(first), end: endOfWeek(endOfMonth(first)) })
  return {
    title: format(first, "MMMM yyyy"),
    previous: toMonth(addMonths(first, -1)),
    next: toMonth(addMonths(first, 1)),
    days: days.map(toDay),
  }
}
