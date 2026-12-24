import { expect, it } from "vitest"
import { describeDueDate, isDueWithin } from "./due-date"

const now = new Date(2026, 11, 30, 23, 30)

it("compares whole days, not hours", () => {
  const status = (date: string) => describeDueDate(date, false, now).status
  expect(["2026-12-29", "2026-12-30", "2027-01-01", "2027-01-02"].map(status)).toEqual([
    "overdue",
    "soon",
    "soon",
    "later",
  ])
})
it("is never overdue once done, and shows the year only when it differs", () => {
  expect(describeDueDate("2026-12-01", true, now)).toEqual({ text: "Dec 1", status: "done" })
  expect(describeDueDate("2027-01-02", false, now).text).toBe("Jan 2, 2027")
})

it("counts whole days and includes passed ones when asking what is due within some days", () => {
  const isSoon = (date: string) => isDueWithin(date, 7, now)
  expect(["2026-12-01", "2027-01-06", "2027-01-07"].map(isSoon)).toEqual([true, true, false])
})
