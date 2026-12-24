import { arrayMove } from "@dnd-kit/sortable"
import type { BoardColumnData } from "./queries"

/** Pure functions for rearranging a board while something is being dragged. */

type Column = Pick<BoardColumnData, "id"> & { cards: { id: string }[] }

export type CardPlace = { columnId: string; beforeCardId: string | null }

export function findColumnOfCard<T extends Column>(columns: T[], cardId: string): T | undefined {
  return columns.find((column) => column.cards.some((card) => card.id === cardId))
}

/** Where a card is, described the way the server stores it: its column and the card after it. */
export function placeOfCard(columns: Column[], cardId: string): CardPlace | null {
  const column = findColumnOfCard(columns, cardId)
  if (!column) return null
  const index = column.cards.findIndex((card) => card.id === cardId)
  return { columnId: column.id, beforeCardId: column.cards[index + 1]?.id ?? null }
}

/**
 * Moves a card to where `overId` is, which can be another card or a column. `insertAfter` only
 * matters when entering a different column; within one, the cards in between shift over.
 */
export function moveCardOver<T extends Column>(
  columns: T[],
  cardId: string,
  overId: string,
  insertAfter: boolean,
): T[] {
  const source = findColumnOfCard(columns, cardId)
  const target = columns.find((column) => column.id === overId) ?? findColumnOfCard(columns, overId)
  if (!source || !target || cardId === overId) return columns

  const fromIndex = source.cards.findIndex((card) => card.id === cardId)
  const overIndex = target.cards.findIndex((card) => card.id === overId)

  if (source.id === target.id) {
    if (overIndex === -1) return columns
    return replaceCards(columns, source.id, arrayMove(source.cards, fromIndex, overIndex))
  }

  const toIndex = overIndex === -1 ? target.cards.length : overIndex + (insertAfter ? 1 : 0)
  const withoutCard = source.cards.filter((card) => card.id !== cardId)
  const withCard = target.cards.toSpliced(toIndex, 0, source.cards[fromIndex])
  return replaceCards(replaceCards(columns, source.id, withoutCard), target.id, withCard)
}

export function moveColumnOver<T extends Column>(columns: T[], columnId: string, overId: string): T[] {
  const from = columns.findIndex((column) => column.id === columnId)
  const to = columns.findIndex((column) => column.id === overId)
  return from === -1 || to === -1 || from === to ? columns : arrayMove(columns, from, to)
}

function replaceCards<T extends Column>(columns: T[], columnId: string, cards: T["cards"]): T[] {
  return columns.map((column) => (column.id === columnId ? { ...column, cards } : column))
}
