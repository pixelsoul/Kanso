import { expect, it } from "vitest"
import { groupByUrgency } from "./work-groups"

const group = (...dueDates: (string | null)[]) =>
  groupByUrgency(dueDates.map((dueDate) => ({ dueDate })), "2026-12-30").map(({ name, cards }) => [
    name,
    cards.map((card) => card.dueDate),
  ])

it("puts each card in one group, the most urgent group first", () => {
  expect(
    group(null, "2027-01-07", "2026-12-29", "2027-01-06", "2026-12-30", "2026-12-31"),
  ).toEqual([
    ["Overdue", ["2026-12-29"]],
    ["Today", ["2026-12-30"]],
    ["Next 7 days", ["2027-01-06", "2026-12-31"]],
    ["Later", ["2027-01-07"]],
    ["No due date", [null]],
  ])
})

it("leaves out empty groups", () => {
  expect(group("2026-12-30")).toEqual([["Today", ["2026-12-30"]]])
  expect(group()).toEqual([])
})
