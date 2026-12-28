import { and, asc, eq, isNull, type SQL } from "drizzle-orm"
import { cache } from "react"
import { db } from "@/db"
import { board, boardColumn, card, project, projectMember } from "@/db/schema"

/** Cards from every project the user belongs to, but no archived ones, by due date. Within a day, done ones come last. */
export async function listCards(userId: string, ...conditions: SQL[]) {
  return db
    .select({
      id: card.id,
      number: card.number,
      title: card.title,
      priority: card.priority,
      dueDate: card.dueDate,
      updatedAt: card.updatedAt,
      isNew: card.isNewToAssignee,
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
    .where(and(isNull(card.archivedAt), ...conditions))
    .orderBy(asc(card.dueDate), asc(boardColumn.isDone), asc(project.key), asc(card.number))
}

/** What the user still has to do. Cached per request, because the nav and the top bar both show it. */
export const listAssignedCards = cache((userId: string) =>
  listCards(userId, eq(card.assigneeId, userId), eq(boardColumn.isDone, false)),
)

export type CardListItem = Awaited<ReturnType<typeof listCards>>[number]
