import { randomUUID } from "node:crypto"
import type { PgTable } from "drizzle-orm/pg-core"
import type { Transaction } from "@/db"
import { board, boardColumn, card, cardLabel, comment, subtask } from "@/db/schema"
import { initialPositions } from "@/lib/position"
import type { TransferBoard } from "./format"

type Target = {
  projectId: string
  /** The person importing. Only things under their own name become theirs. */
  importer: { id: string; name: string }
  /** By lower-case name. */
  labelIds: Map<string, string>
}

type Rows = {
  boards: (typeof board.$inferInsert)[]
  columns: (typeof boardColumn.$inferInsert)[]
  cards: (typeof card.$inferInsert)[]
  cardLabels: (typeof cardLabel.$inferInsert)[]
  subtasks: (typeof subtask.$inferInsert)[]
  comments: (typeof comment.$inferInsert)[]
}

/** Adds the boards with everything on them, and returns their ids. */
export async function insertBoards(tx: Transaction, boards: TransferBoard[], target: Target) {
  const rows = toRows(boards, target)
  await insertAll(tx, board, rows.boards)
  await insertAll(tx, boardColumn, rows.columns)
  await insertAll(tx, card, rows.cards)
  await insertAll(tx, cardLabel, rows.cardLabels)
  await insertAll(tx, subtask, rows.subtasks)
  await insertAll(tx, comment, rows.comments)
  return rows.boards.map(({ id }) => id!)
}

/** Postgres limits the values in one statement, so long lists go in parts. */
const ROWS_PER_INSERT = 1_000

async function insertAll<T extends PgTable>(tx: Transaction, table: T, rows: T["$inferInsert"][]) {
  for (let i = 0; i < rows.length; i += ROWS_PER_INSERT) {
    await tx.insert(table).values(rows.slice(i, i + ROWS_PER_INSERT))
  }
}

function toRows(boards: TransferBoard[], { projectId, importer, labelIds }: Target): Rows {
  const rows: Rows = {
    boards: [],
    columns: [],
    cards: [],
    cardLabels: [],
    subtasks: [],
    comments: [],
  }
  const isImporter = (name: string | null) =>
    name?.trim().toLowerCase() === importer.name.trim().toLowerCase()
  const now = Date.now()
  /** Boards and subtasks are shown oldest first, so each is made a moment after the last. */
  const inOrder = (index: number) => new Date(now + index)

  boards.forEach(({ columns, ...details }, boardIndex) => {
    const boardId = randomUUID()
    rows.boards.push({ ...details, id: boardId, projectId, createdAt: inOrder(boardIndex) })
    const columnPositions = initialPositions(columns.length)

    columns.forEach(({ cards, ...details }, columnIndex) => {
      const columnId = randomUUID()
      rows.columns.push({
        ...details,
        id: columnId,
        boardId,
        position: columnPositions[columnIndex],
      })
      const cardPositions = initialPositions(cards.length)

      cards.forEach(
        ({ assignee, labels, subtasks, comments, doneAt, archivedAt, ...details }, cardIndex) => {
          const cardId = randomUUID()
          rows.cards.push({
            ...details,
            id: cardId,
            projectId,
            columnId,
            position: cardPositions[cardIndex],
            createdById: importer.id,
            assigneeId: isImporter(assignee) ? importer.id : null,
            doneAt: doneAt ? new Date(doneAt) : null,
            archivedAt: archivedAt ? new Date(archivedAt) : null,
          })
          for (const labelId of new Set(labels.map((name) => labelIds.get(name.toLowerCase())))) {
            if (labelId) rows.cardLabels.push({ cardId, labelId })
          }
          subtasks.forEach((fields, index) =>
            rows.subtasks.push({ ...fields, cardId, createdAt: inOrder(index) }),
          )
          for (const { author, body, createdAt } of comments) {
            rows.comments.push({
              cardId,
              body,
              createdAt: new Date(createdAt),
              ...(isImporter(author) ? { authorId: importer.id } : { authorName: author }),
            })
          }
        },
      )
    })
  })
  return rows
}
