import { addDays, addMonths, addWeeks, format, parseISO, startOfMonth } from "date-fns"

/** From `start` up to, but not including, `end`. */
export type Span = { start: Date; end: Date }
/** One step along a chart. */
export type Bucket = Span & {
  /** Short, for along the axis. */
  tick: string
  /** In full, for the readout and the table. */
  name: string
}

type Period = {
  label: string
  /** The same period, but earlier. For comparing. */
  before: string
  /** How many steps it is divided into, and how to get from one to another. */
  count: number
  add: (date: Date, steps: number) => Date
  /** Where the last step starts, given that the period ends with today. */
  lastStart: (today: Date) => Date
  tick: string
  name: (bucket: Span) => string
}

const day = (date: Date) => format(date, "MMM d")

export const PERIODS = {
  days: {
    label: "Last 30 days",
    before: "the 30 days before",
    count: 30,
    add: addDays,
    lastStart: (today) => today,
    tick: "MMM d",
    name: ({ start }) => format(start, "EEEE, MMM d"),
  },
  weeks: {
    label: "Last 12 weeks",
    before: "the 12 weeks before",
    count: 12,
    add: addWeeks,
    // Seven days that end today, so the last week is as long as the others.
    lastStart: (today) => addDays(today, -6),
    tick: "MMM d",
    name: ({ start, end }) => `${day(start)} – ${day(addDays(end, -1))}`,
  },
  months: {
    label: "Last 12 months",
    before: "a year earlier",
    count: 12,
    add: addMonths,
    lastStart: startOfMonth,
    tick: "MMM",
    name: ({ start }) => format(start, "MMMM yyyy"),
  },
} satisfies Record<string, Period>

export type PeriodId = keyof typeof PERIODS
export const DEFAULT_PERIOD: PeriodId = "days"
export const isPeriodId = (value: string): value is PeriodId => Object.hasOwn(PERIODS, value)

/** Divides the period that ends with today, a plain day like 2027-01-31, into its steps. */
export function toBuckets(id: PeriodId, today: string): Bucket[] {
  const period: Period = PERIODS[id]
  const lastStart = period.lastStart(parseISO(today))
  const tomorrow = addDays(parseISO(today), 1)
  return Array.from({ length: period.count }, (_, i) => {
    const stepsBack = period.count - 1 - i
    const span = {
      start: period.add(lastStart, -stepsBack),
      end: stepsBack === 0 ? tomorrow : period.add(lastStart, 1 - stepsBack),
    }
    return { ...span, tick: format(span.start, period.tick), name: period.name(span) }
  })
}

/** All steps together, and the period of the same length to compare it with. */
export function toSpans(id: PeriodId, buckets: Bucket[]): { current: Span; previous: Span } {
  const { add, count }: Period = PERIODS[id]
  const current = { start: buckets[0].start, end: buckets[buckets.length - 1].end }
  return { current, previous: { start: add(current.start, -count), end: add(current.end, -count) } }
}

export const isWithin = (date: Date, { start, end }: Span) => date >= start && date < end
