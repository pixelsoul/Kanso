import { parseISO } from "date-fns"
import { describe, expect, it } from "vitest"
import { byBoard, byPerson, byPriority } from "./breakdown"
import { toBuckets, toSpans } from "./period"
import type { CardFact } from "./queries"
import { toTicks } from "./scale"
import { summarize } from "./summary"
import { toTrend } from "./trend"

const TODAY = "2027-03-10"

const card = (fields: Partial<CardFact> = {}): CardFact => ({
  id: crypto.randomUUID(),
  title: "Card",
  boardId: "board",
  columnId: "column",
  assigneeId: null,
  priority: "none",
  dueDate: null,
  isDone: false,
  createdAt: parseISO("2027-01-01T12:00"),
  doneAt: null,
  isArchived: false,
  ...fields,
})

const done = (from: string, to: string) =>
  card({ isDone: true, createdAt: parseISO(from), doneAt: parseISO(to) })

describe("periods", () => {
  it.each([
    ["days", 30, "2027-02-09", "2027-01-10"],
    ["weeks", 12, "2026-12-17", "2026-09-24"],
    ["months", 12, "2026-04-01", "2025-04-01"],
  ] as const)("divides %s without gaps, up to the end of today", (id, count, start, before) => {
    const buckets = toBuckets(id, TODAY)
    expect(buckets).toHaveLength(count)
    buckets.slice(1).forEach((bucket, i) => expect(bucket.start).toEqual(buckets[i].end))
    const { current, previous } = toSpans(id, buckets)
    expect(current).toEqual({ start: parseISO(start), end: parseISO("2027-03-11") })
    expect(previous.start).toEqual(parseISO(before))
  })

  it("names the steps", () => {
    const lastOf = (id: "days" | "weeks" | "months") => toBuckets(id, TODAY).at(-1)!
    expect(lastOf("days").name).toBe("Wednesday, Mar 10")
    expect(lastOf("weeks").name).toBe("Mar 4 – Mar 10")
    expect(lastOf("months")).toMatchObject({ name: "March 2027", tick: "Mar" })
  })
})

describe("trend", () => {
  const trendOf = (...cards: CardFact[]) => toTrend(cards, toBuckets("days", TODAY))

  it("follows cards from being added to being finished", () => {
    const points = trendOf(
      card(),
      done("2027-03-08T09:00", "2027-03-09T23:59"),
      card({ createdAt: parseISO("2027-03-10T00:00") }),
    )
    expect(points.slice(-4).map(({ added, finished, open }) => [added, finished, open])).toEqual([
      [0, 0, 1],
      [1, 0, 2],
      [0, 1, 1],
      [1, 0, 2],
    ])
    points.slice(1).forEach(({ added, finished, open }, i) => {
      expect(open).toBe(points[i].open + added - finished)
    })
  })

  it("leaves out done cards without a time, and copes with ones done before they were added", () => {
    const imported = done("2027-03-10T12:00", "2027-03-05T12:00")
    const points = trendOf(card({ isDone: true }), imported)
    expect(points.every(({ open }) => open === 0)).toBe(true)
    expect(points.filter(({ finished }) => finished > 0)).toHaveLength(1)
  })
})

describe("summary", () => {
  const summaryOf = (...cards: CardFact[]) =>
    summarize(cards, toSpans("days", toBuckets("days", TODAY)), TODAY)

  it("counts what is open, late and finished", () => {
    const late = card({ dueDate: "2027-03-09" })
    const later = card({ dueDate: "2027-03-01" })
    const summary = summaryOf(
      late,
      later,
      card({ dueDate: TODAY }),
      { ...done("2027-02-20T12:00", "2027-02-21T12:00"), dueDate: "2027-01-01" },
      done("2027-01-10T12:00", "2027-01-20T12:00"),
      done("2026-01-10T12:00", "2026-01-20T12:00"),
    )
    expect(summary).toMatchObject({ total: 6, open: 3, done: 3, finished: 1, finishedBefore: 1 })
    expect(summary.overdue).toEqual([later, late])
  })

  it("takes the middle time to finish, without cards that were done right away", () => {
    const summary = summaryOf(
      done("2027-03-01T12:00", "2027-03-02T12:00"),
      done("2027-03-01T12:00", "2027-03-04T12:00"),
      done("2027-01-01T12:00", "2027-03-01T12:00"),
      done("2027-03-05T12:00", "2027-03-05T12:00"),
      done("2027-03-10T12:00", "2027-03-05T12:00"),
    )
    expect(summary.daysToFinish).toBe(3)
    expect(summaryOf(card()).daysToFinish).toBeNull()
  })
})

describe("breakdowns", () => {
  const cards = [
    card({ assigneeId: "ann", priority: "urgent", dueDate: "2027-01-01" }),
    card({ assigneeId: "bob" }),
    card({ assigneeId: "bob" }),
    card({ assigneeId: "ann", isDone: true, priority: "urgent", boardId: "other" }),
    card(),
  ]

  it("counts open cards per person, with nobody last", () => {
    const people = byPerson(cards, [{ id: "ann" }, { id: "bob" }, { id: "cas" }], TODAY)
    expect(people.map(({ person, count, overdue }) => [person?.id, count, overdue])).toEqual([
      ["bob", 2, 0],
      ["ann", 1, 1],
      ["cas", 0, 0],
      [undefined, 1, 0],
    ])
  })

  it("counts per priority and board", () => {
    expect(byPriority(cards)[0]).toEqual({ priority: "urgent", count: 1 })
    const boards = ["board", "other", "empty"].map((id) => ({ id, name: id, columns: [] }))
    expect(byBoard(cards, boards).map(({ total, done }) => [total, done])).toEqual([
      [4, 0],
      [1, 1],
      [0, 0],
    ])
  })
})

it.each([
  [0, [0, 1]],
  [3, [0, 1, 2, 3]],
  [7, [0, 2, 4, 6, 8]],
  [41, [0, 20, 40, 60]],
  [100, [0, 50, 100]],
  [130, [0, 50, 100, 150]],
])("scales an axis for %i", (highest, ticks) => expect(toTicks(highest)).toEqual(ticks))
