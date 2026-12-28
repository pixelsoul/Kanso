import { addDays, format, parseISO } from "date-fns"

/** The day this many days later, or earlier if negative. Days are written like 2027-01-31. */
export const shiftDay = (day: string, days: number) =>
  format(addDays(parseISO(day), days), "yyyy-MM-dd")
