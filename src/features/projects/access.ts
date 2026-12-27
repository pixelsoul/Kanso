import { and, eq, gt, inArray, sql, type Column } from "drizzle-orm"
import { db } from "@/db"
import {
  attachment,
  board,
  boardColumn,
  card,
  label,
  projectInvite,
  projectMember,
  serverAdmin,
} from "@/db/schema"
import { AppError, NotFoundError } from "@/lib/errors"

/**
 * The single place that decides who can reach what. Membership of the project gives access to
 * everything in it, so each lookup joins its way up to the user's membership.
 */
const isMember = (userId: string, projectId: Column | string) =>
  and(eq(projectMember.projectId, projectId), eq(projectMember.userId, userId))

function found<T>(rows: T[], what: string): T {
  if (rows.length === 0) throw new NotFoundError(what)
  return rows[0]
}

/** Server admins can help people back into their accounts. It gives no access to projects. */
export async function isServerAdmin(userId: string) {
  const rows = await db
    .select({ userId: serverAdmin.userId })
    .from(serverAdmin)
    .where(eq(serverAdmin.userId, userId))
  return rows.length > 0
}

export async function requireServerAdmin(userId: string) {
  if (!(await isServerAdmin(userId))) throw new AppError("Only a server admin can do that.")
}

export async function requireProject(userId: string, projectId: string) {
  const rows = await db
    .select({ id: projectMember.projectId, role: projectMember.role })
    .from(projectMember)
    .where(and(eq(projectMember.projectId, projectId), eq(projectMember.userId, userId)))
  return found(rows, "Project")
}

export async function requireProjectAdmin(userId: string, projectId: string) {
  const project = await requireProject(userId, projectId)
  if (project.role !== "admin") throw new AppError("Only project admins can do that.")
  return project
}

/** For joining: here the link gives access, not membership. */
export async function requireInvite(token: string) {
  const [invite] = await db
    .select({ projectId: projectInvite.projectId })
    .from(projectInvite)
    .where(and(eq(projectInvite.token, token), gt(projectInvite.expiresAt, sql`now()`)))
  if (!invite) throw new AppError("This invite link doesn't work any more.")
  return invite
}

export async function requireBoard(userId: string, boardId: string) {
  const rows = await db
    .select({ id: board.id, projectId: board.projectId })
    .from(board)
    .innerJoin(projectMember, isMember(userId, board.projectId))
    .where(eq(board.id, boardId))
  return found(rows, "Board")
}

export async function requireColumn(userId: string, columnId: string) {
  const rows = await db
    .select({
      id: boardColumn.id,
      boardId: board.id,
      projectId: board.projectId,
      isDone: boardColumn.isDone,
    })
    .from(boardColumn)
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(projectMember, isMember(userId, board.projectId))
    .where(eq(boardColumn.id, columnId))
  return found(rows, "Column")
}

export async function requireCard(userId: string, cardId: string) {
  const rows = await db
    .select({
      id: card.id,
      projectId: card.projectId,
      boardId: boardColumn.boardId,
      isDone: boardColumn.isDone,
      doneAt: card.doneAt,
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(projectMember, isMember(userId, card.projectId))
    .where(eq(card.id, cardId))
  return found(rows, "Card")
}

export async function requireAttachment(userId: string, attachmentId: string) {
  const rows = await db
    .select({ id: attachment.id, name: attachment.name, size: attachment.size })
    .from(attachment)
    .innerJoin(card, eq(card.id, attachment.cardId))
    .innerJoin(projectMember, isMember(userId, card.projectId))
    .where(eq(attachment.id, attachmentId))
  return found(rows, "Attachment")
}

export async function requireLabel(userId: string, labelId: string) {
  const rows = await db
    .select({ id: label.id, projectId: label.projectId })
    .from(label)
    .innerJoin(projectMember, isMember(userId, label.projectId))
    .where(eq(label.id, labelId))
  return found(rows, "Label")
}

/** Check access to the project first: this only makes sure the assignee is a member of it. */
export async function requireAssigneeInProject(projectId: string, assigneeId: string) {
  const rows = await db
    .select({ id: projectMember.userId })
    .from(projectMember)
    .where(isMember(assigneeId, projectId))
  return found(rows, "Member")
}

/** Check access to the project first: this only makes sure the labels are part of it. */
export async function requireLabelsInProject(projectId: string, labelIds: string[]) {
  const unique = [...new Set(labelIds)]
  if (unique.length === 0) return []
  const rows = await db
    .select({ id: label.id })
    .from(label)
    .where(and(eq(label.projectId, projectId), inArray(label.id, unique)))
  if (rows.length !== unique.length) throw new NotFoundError("Label")
  return rows
}
