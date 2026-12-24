import { expect, it } from "vitest"
import { describeMonth, parseMonth } from "./month"

it("falls back to the current month for anything that isn't a month", () => {
  const now = new Date(2026, 11, 31, 23, 59)
  expect(parseMonth("2027-02", now)).toBe("2027-02")
  for (const value of [undefined, "", "2027-13", "0000-01", "2027-1", ["2027-01"]]) {
    expect(parseMonth(value, now)).toBe("2026-12")
  }
})

it("covers whole weeks and crosses years", () => {
  const { title, previous, next, days } = describeMonth("2027-01")
  expect([title, previous, next]).toEqual(["January 2027", "2026-12", "2027-02"])
  expect([days[0], days.at(-1), days.length]).toEqual(["2026-12-27", "2027-02-06", 42])
})
