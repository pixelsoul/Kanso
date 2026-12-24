import { describe, expect, it } from "vitest"
import { moveCardOver, moveColumnOver, placeOfCard } from "./board-state"

const cards = (...ids: string[]) => ids.map((id) => ({ id }))
const board = () => [
  { id: "todo", cards: cards("a", "b", "c") },
  { id: "doing", cards: cards("d") },
  { id: "done", cards: [] as { id: string }[] },
]
const layout = (columns: ReturnType<typeof board>) =>
  columns.map((column) => `${column.id}:${column.cards.map((card) => card.id).join("")}`)

describe("moveCardOver", () => {
  it("reorders within a column", () => {
    expect(layout(moveCardOver(board(), "a", "c", false))[0]).toBe("todo:bca")
    expect(layout(moveCardOver(board(), "c", "a", false))[0]).toBe("todo:cab")
  })
  it("enters another column before or after the card it is over", () => {
    expect(layout(moveCardOver(board(), "a", "d", false))).toEqual(["todo:bc", "doing:ad", "done:"])
    expect(layout(moveCardOver(board(), "a", "d", true))).toEqual(["todo:bc", "doing:da", "done:"])
  })
  it("drops into an empty column", () => {
    expect(layout(moveCardOver(board(), "b", "done", false))).toEqual(["todo:ac", "doing:d", "done:b"])
  })
  it("ignores itself, its own column and unknown ids", () => {
    const columns = board()
    for (const over of ["a", "todo", "nope"]) {
      expect(moveCardOver(columns, "a", over, false)).toBe(columns)
    }
  })
})

it("moveColumnOver swaps column order", () => {
  expect(moveColumnOver(board(), "todo", "done").map((c) => c.id)).toEqual(["doing", "done", "todo"])
})

it("placeOfCard names the following card", () => {
  expect(placeOfCard(board(), "a")).toEqual({ columnId: "todo", beforeCardId: "b" })
  expect(placeOfCard(board(), "c")).toEqual({ columnId: "todo", beforeCardId: null })
})
