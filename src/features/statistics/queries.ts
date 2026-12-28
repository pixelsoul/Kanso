import { and, asc, eq, isNotNull, isNull, or, sql } from "drizzle-orm"
import { db } from "@/db"
import { board, boardColumn, card } from "@/db/schema"

/**
 * What the statistics are made of. Finished cards keep counting once they are archived, while others
 * count as given up. The browser does the counting, as only it knows which day it is
 * for the reader. Call `requireProject` first: this does not check access.
 */
export async function listCardFacts(projectId: string) {
  return db
    .select({
      id: card.id,
      title: card.title,
      boardId: boardColumn.boardId,
      columnId: card.columnId,
      assigneeId: card.assigneeId,
      priority: card.priority,
      dueDate: card.dueDate,
      isDone: boardColumn.isDone,
      createdAt: card.createdAt,
      doneAt: card.doneAt,
      isArchived: sql<boolean>`${isNotNull(card.archivedAt)}`,
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .where(
      and(eq(card.projectId, projectId), or(isNull(card.archivedAt), eq(boardColumn.isDone, true))),
    )
}

/** The project's boards with their columns, in order. The same access rule applies. */
export async function listBoardOutlines(projectId: string) {
  return db.query.board.findMany({
    where: eq(board.projectId, projectId),
    columns: { id: true, name: true },
    with: {
      columns: {
        columns: { id: true, name: true, color: true },
        orderBy: asc(boardColumn.position),
      },
    },
    orderBy: asc(board.createdAt),
  })
}

export type CardFact = Awaited<ReturnType<typeof listCardFacts>>[number]
export type BoardOutline = Awaited<ReturnType<typeof listBoardOutlines>>[number]
