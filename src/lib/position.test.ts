import { expect, it } from "vitest"
import { initialPositions, positionAtEnd, positionBefore } from "./position"

const list = () => {
  const [a, b, c] = initialPositions(3)
  return [
    { id: "a", position: a },
    { id: "b", position: b },
    { id: "c", position: c },
  ]
}
const orderAfterMove = (movingId: string, beforeId: string | null) => {
  const position = positionBefore(list(), movingId, beforeId)
  return list()
    .map((item) => (item.id === movingId ? { ...item, position } : item))
    .sort((x, y) => (x.position < y.position ? -1 : 1))
    .map((item) => item.id)
    .join("")
}

it("places an item before another, or at the end", () => {
  expect(orderAfterMove("c", "a")).toBe("cab")
  expect(orderAfterMove("a", "c")).toBe("bac")
  expect(orderAfterMove("a", null)).toBe("bca")
})
it("falls back to the end when the neighbour is gone", () => {
  expect(orderAfterMove("a", "deleted")).toBe("bca")
})
it("starts an empty list", () => {
  expect(positionAtEnd([])).toBeTruthy()
})
