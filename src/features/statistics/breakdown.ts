import { PRIORITIES, type Priority } from "@/features/cards/priorities"
import type { BoardOutline, CardFact } from "./queries"
import { isOverdue } from "./summary"

const isOpen = (card: CardFact) => !card.isDone

/** As the columns are on the board, so without archived cards. */
export function byColumn(cards: CardFact[], { columns }: BoardOutline) {
  return columns.map((column) => ({
    ...column,
    count: cards.filter((card) => card.columnId === column.id && !card.isArchived).length,
  }))
}

export function byBoard(cards: CardFact[], boards: BoardOutline[]) {
  return boards.map(({ id, name }) => {
    const onBoard = cards.filter((card) => card.boardId === id)
    return { id, name, total: onBoard.length, done: onBoard.filter((card) => card.isDone).length }
  })
}

/** Open cards of each person, most first, with those for nobody last. */
export function byPerson<Person extends { id: string }>(
  cards: CardFact[],
  people: Person[],
  today: string,
) {
  const count = (person: Person | null) => {
    const theirs = cards.filter((card) => isOpen(card) && card.assigneeId === (person?.id ?? null))
    const overdue = theirs.filter((card) => isOverdue(card, today)).length
    return { person, count: theirs.length, overdue }
  }
  return [...people.map(count).toSorted((a, b) => b.count - a.count), count(null)]
}

/** Open cards of each priority, most urgent first. */
export function byPriority(cards: CardFact[]): { priority: Priority; count: number }[] {
  return PRIORITIES.toReversed().map((priority) => ({
    priority,
    count: cards.filter((card) => isOpen(card) && card.priority === priority).length,
  }))
}
