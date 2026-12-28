import { asc, count, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { attachment, board, boardColumn, card, comment, label, subtask } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"

/**
 * Everything the board page shows, card details included, so a card opens without another request.
 * Call `requireBoard` first: this does not check access.
 */
export async function getBoard(boardId: string) {
  return db.query.board.findFirst({
    where: eq(board.id, boardId),
    columns: { id: true, name: true, showDescriptions: true },
    with: {
      project: {
        columns: { id: true, name: true, key: true },
        with: {
          labels: { columns: { id: true, name: true, color: true }, orderBy: asc(label.name) },
          members: { columns: { userId: true }, with: { user: PERSON } },
        },
      },
      columns: {
        columns: { id: true, name: true, color: true, isDone: true },
        orderBy: asc(boardColumn.position),
        with: {
          cards: {
            columns: {
              id: true,
              number: true,
              title: true,
              description: true,
              priority: true,
              dueDate: true,
              assigneeId: true,
              doneAt: true,
              createdAt: true,
            },
            orderBy: asc(card.position),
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
          },
        },
      },
    },
  })
}

/**
 * The boards of these projects with how full their columns are. Pass only projects the user
 * belongs to: this does not check access.
 */
export async function listBoardSummaries(projectIds: string[]) {
  const [boards, counts] = await Promise.all([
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
    db
      .select({ columnId: card.columnId, cardCount: count() })
      .from(card)
      .where(inArray(card.projectId, projectIds))
      .groupBy(card.columnId),
  ])
  const countByColumn = new Map(counts.map(({ columnId, cardCount }) => [columnId, cardCount]))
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
export type BoardColumnData = BoardData["columns"][number]
export type CardData = BoardColumnData["cards"][number]
export type AttachmentData = CardData["attachments"][number]
export type LabelData = BoardData["project"]["labels"][number]
