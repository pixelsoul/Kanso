import { and, asc, count, eq, inArray, isNotNull, isNull, type SQL } from "drizzle-orm"
import { db } from "@/db"
import { attachment, board, boardColumn, card, comment, label, subtask } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"

/** Everything the dialog of a card shows. */
const FULL_CARD = {
  columns: {
    id: true,
    number: true,
    title: true,
    description: true,
    priority: true,
    dueDate: true,
    assigneeId: true,
    doneAt: true,
    archivedAt: true,
    createdAt: true,
  },
  with: {
    createdBy: PERSON,
    cardLabels: { columns: { labelId: true } },
    subtasks: {
      columns: { id: true, title: true, isDone: true },
      orderBy: asc(subtask.createdAt),
    },
    attachments: {
      columns: { id: true, name: true, size: true },
      orderBy: asc(attachment.createdAt),
    },
    comments: {
      columns: {
        id: true,
        body: true,
        via: true,
        createdAt: true,
        authorId: true,
        authorName: true,
        isAutomatic: true,
      },
      with: { author: PERSON },
      orderBy: asc(comment.createdAt),
    },
  },
} as const

/** The board itself, with what its cards can refer to. */
const SETUP = {
  columns: { id: true, name: true, showDescriptions: true },
  with: {
    project: {
      columns: { id: true, name: true, key: true },
      with: {
        labels: { columns: { id: true, name: true, color: true }, orderBy: asc(label.name) },
        members: { columns: { userId: true }, with: { user: PERSON } },
      },
    },
  },
} as const

const COLUMN = {
  columns: { id: true, name: true, color: true, isDone: true },
  orderBy: asc(boardColumn.position),
} as const

/**
 * Everything the board page shows, card details included, so a card opens without another request.
 * Call `requireBoard` first: this does not check access.
 */
export async function getBoard(boardId: string) {
  const [found, archived] = await Promise.all([
    db.query.board.findFirst({
      where: eq(board.id, boardId),
      columns: SETUP.columns,
      with: {
        ...SETUP.with,
        columns: {
          ...COLUMN,
          with: {
            cards: {
              ...FULL_CARD,
              where: isNull(card.archivedAt),
              orderBy: asc(card.position),
            },
          },
        },
      },
    }),
    countCards(and(inArray(card.columnId, columnIdsOf(boardId)), isNotNull(card.archivedAt))),
  ])
  if (!found) return undefined
  const columns = found.columns.map((column) => ({
    ...column,
    archivedCount: archived.get(column.id) ?? 0,
  }))
  return { ...found, columns }
}

/** The board without its cards. The same access rule applies. */
export async function getBoardSetup(boardId: string) {
  return db.query.board.findFirst({
    where: eq(board.id, boardId),
    columns: SETUP.columns,
    with: { ...SETUP.with, columns: COLUMN },
  })
}

/** An archived card of the board with all its details. The same access rule applies. */
export async function getArchivedCard(boardId: string, cardId: string) {
  return db.query.card.findFirst({
    where: and(
      eq(card.id, cardId),
      inArray(card.columnId, columnIdsOf(boardId)),
      isNotNull(card.archivedAt),
    ),
    columns: { ...FULL_CARD.columns, columnId: true },
    with: FULL_CARD.with,
  })
}

const columnIdsOf = (boardId: string) =>
  db.select({ id: boardColumn.id }).from(boardColumn).where(eq(boardColumn.boardId, boardId))

/** How many of these cards each column has. Columns without any are left out. */
async function countCards(where: SQL | undefined) {
  const counts = await db
    .select({ columnId: card.columnId, cardCount: count() })
    .from(card)
    .where(where)
    .groupBy(card.columnId)
  return new Map(counts.map(({ columnId, cardCount }) => [columnId, cardCount]))
}

/**
 * The boards of these projects with how full their columns are. Pass only projects the user
 * belongs to: this does not check access.
 */
export async function listBoardSummaries(projectIds: string[]) {
  const [boards, countByColumn] = await Promise.all([
    db.query.board.findMany({
      where: inArray(board.projectId, projectIds),
      columns: { id: true, name: true, projectId: true },
      with: {
        columns: {
          columns: { id: true, name: true, color: true },
          orderBy: asc(boardColumn.position),
        },
      },
      orderBy: asc(board.createdAt),
    }),
    countCards(and(inArray(card.projectId, projectIds), isNull(card.archivedAt))),
  ])
  return boards.map((found) => ({
    ...found,
    columns: found.columns.map((column) => ({
      ...column,
      cardCount: countByColumn.get(column.id) ?? 0,
    })),
  }))
}

export type BoardSummary = Awaited<ReturnType<typeof listBoardSummaries>>[number]
export type BoardData = NonNullable<Awaited<ReturnType<typeof getBoard>>>
export type BoardSetup = NonNullable<Awaited<ReturnType<typeof getBoardSetup>>>
export type BoardColumnData = BoardData["columns"][number]
export type CardData = BoardColumnData["cards"][number]
export type AttachmentData = CardData["attachments"][number]
export type LabelData = BoardData["project"]["labels"][number]
