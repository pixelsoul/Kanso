import { expect, it } from "vitest"
import { addViewed, viewedAt } from "./viewed"

it("reads the board and card from the address", () => {
  expect(viewedAt("/boards/b1", "c1")).toEqual({ boardId: "b1", cardId: "c1" })
  expect(viewedAt("/boards/b1/archive", "c1")).toEqual({ cardId: "c1" })
  expect(viewedAt("/projects/p1", null)).toEqual({})
})

it("puts the latest first, once, and keeps a limited number", () => {
  const cards = Array.from({ length: 12 }, (_, index) => `c${index}`)
  const viewed = addViewed({ cards, boards: ["b1"] }, { cardId: "c5" })
  expect(viewed.cards).toHaveLength(12)
  expect(viewed.cards.slice(0, 3)).toEqual(["c5", "c0", "c1"])
  expect(addViewed(viewed, { cardId: "new" }).cards).toHaveLength(12)
  expect(viewed.boards).toEqual(["b1"])
})
