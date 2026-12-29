import { expect, it } from "vitest"
import { dueDateChoices } from "./due-date-choices"

it("offers days near today, with next week starting on Monday", () => {
  expect(dueDateChoices("2026-12-30", null)).toEqual([
    { name: "Today", day: "2026-12-30", text: "Wed, Dec 30" },
    { name: "Tomorrow", day: "2026-12-31", text: "Thu, Dec 31" },
    { name: "Next week", day: "2027-01-04", text: "Mon, Jan 4, 2027" },
  ])
})

it("keeps another day that is set as a choice, but only once", () => {
  const names = (current: string) => dueDateChoices("2026-12-30", current).map(({ name }) => name)
  expect(names("2026-11-02")).toEqual(["Current", "Today", "Tomorrow", "Next week"])
  expect(names("2026-12-31")).toEqual(["Today", "Tomorrow", "Next week"])
})
