import { and, asc, eq, type SQL } from "drizzle-orm"
import { db } from "@/db"
import { board, boardColumn, card, project, projectMember } from "@/db/schema"

/** Cards from every project the user belongs to, the ones due first at the top. */
export async function listCards(userId: string, ...conditions: SQL[]) {
  return db
    .select({
      id: card.id,
      number: card.number,
      title: card.title,
      priority: card.priority,
      dueDate: card.dueDate,
      updatedAt: card.updatedAt,
      isDone: boardColumn.isDone,
      boardId: board.id,
      boardName: board.name,
      projectName: project.name,
      projectKey: project.key,
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(project, eq(project.id, card.projectId))
    .innerJoin(
      projectMember,
      and(eq(projectMember.projectId, project.id), eq(projectMember.userId, userId)),
    )
    .where(and(...conditions))
    .orderBy(asc(card.dueDate), asc(project.key), asc(card.number))
}

/** What the user still has to do. */
export const listAssignedCards = (userId: string) =>
  listCards(userId, eq(card.assigneeId, userId), eq(boardColumn.isDone, false))

export type CardListItem = Awaited<ReturnType<typeof listCards>>[number]
