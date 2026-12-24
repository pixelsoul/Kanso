import { expect, it } from "vitest"
import { EMPTY_FILTER, matchesFilter } from "./card-filter"

const card = {
  title: "Replace disk",
  description: "In the NAS",
  number: 7,
  priority: "high" as const,
  cardLabels: [{ labelId: "l1" }, { labelId: "l2" }],
}
const matches = (filter: Partial<typeof EMPTY_FILTER>) =>
  matchesFilter(card, { ...EMPTY_FILTER, ...filter }, "HL")

it("searches the title, description and card code", () => {
  expect(["DISK", "nas", "hl-7", " "].every((text) => matches({ text }))).toBe(true)
  expect(matches({ text: "router" })).toBe(false)
})
it("needs every chosen label and the priority", () => {
  expect(matches({ labelIds: ["l1", "l2"], priority: "high" })).toBe(true)
  expect(matches({ labelIds: ["l1", "l3"] })).toBe(false)
  expect(matches({ priority: "low" })).toBe(false)
})
