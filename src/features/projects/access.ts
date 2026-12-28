import { and, eq, gt, inArray, or, sql, type Column } from "drizzle-orm"
import { db } from "@/db"
import {
  attachment,
  automation,
  board,
  boardColumn,
  boardTemplate,
  card,
  label,
  project,
  projectInvite,
  projectMember,
  serverAdmin,
} from "@/db/schema"
import { AppError, NotFoundError } from "@/lib/errors"

/**
 * The single place that decides who can reach what. Membership of the project gives access to
 * everything in it, so each lookup joins its way up to the user's membership. Each also returns the
 * `place` it found, for recording what is done there.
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
    .select({
      id: projectMember.projectId,
      role: projectMember.role,
      name: project.name,
      place: { projectId: project.id },
    })
    .from(projectMember)
    .innerJoin(project, eq(project.id, projectMember.projectId))
    .where(and(eq(projectMember.projectId, projectId), eq(projectMember.userId, userId)))
  return found(rows, "Project")
}

/** For queries across projects: the ids of all the projects this person is a member of. */
export const projectIdsOf = (userId: string) =>
  db
    .select({ id: projectMember.projectId })
    .from(projectMember)
    .where(eq(projectMember.userId, userId))

export async function requireProjectAdmin(userId: string, projectId: string) {
  const found = await requireProject(userId, projectId)
  if (found.role !== "admin") throw new AppError("Only project admins can do that.")
  return found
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
    .select({
      id: board.id,
      projectId: board.projectId,
      name: board.name,
      showDescriptions: board.showDescriptions,
      place: { projectId: board.projectId, boardId: board.id, boardName: board.name },
    })
    .from(board)
    .innerJoin(projectMember, isMember(userId, board.projectId))
    .where(eq(board.id, boardId))
  return found(rows, "Board")
}

export async function requireAutomation(userId: string, automationId: string) {
  const rows = await db
    .select({
      id: automation.id,
      trigger: automation.trigger,
      conditions: automation.conditions,
      actions: automation.actions,
      isOn: automation.isOn,
      board: { id: board.id, projectId: board.projectId },
      place: { projectId: board.projectId, boardId: board.id, boardName: board.name },
    })
    .from(automation)
    .innerJoin(board, eq(board.id, automation.boardId))
    .innerJoin(projectMember, isMember(userId, board.projectId))
    .where(eq(automation.id, automationId))
  return found(rows, "Automation")
}

export async function requireColumn(userId: string, columnId: string) {
  const rows = await db
    .select({
      id: boardColumn.id,
      boardId: board.id,
      projectId: board.projectId,
      name: boardColumn.name,
      color: boardColumn.color,
      isDone: boardColumn.isDone,
      place: { projectId: board.projectId, boardId: board.id, boardName: board.name },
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
      boardId: board.id,
      columnId: boardColumn.id,
      columnName: boardColumn.name,
      isDone: boardColumn.isDone,
      doneAt: card.doneAt,
      place: {
        projectId: card.projectId,
        boardId: board.id,
        boardName: board.name,
        cardId: card.id,
        cardNumber: card.number,
        cardTitle: card.title,
      },
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(projectMember, isMember(userId, card.projectId))
    .where(eq(card.id, cardId))
  return found(rows, "Card")
}

export async function requireAttachment(userId: string, attachmentId: string) {
  const rows = await db
    .select({
      id: attachment.id,
      name: attachment.name,
      size: attachment.size,
      place: {
        projectId: card.projectId,
        boardId: board.id,
        boardName: board.name,
        cardId: card.id,
        cardNumber: card.number,
        cardTitle: card.title,
      },
    })
    .from(attachment)
    .innerJoin(card, eq(card.id, attachment.cardId))
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(projectMember, isMember(userId, card.projectId))
    .where(eq(attachment.id, attachmentId))
  return found(rows, "Attachment")
}

export async function requireLabel(userId: string, labelId: string) {
  const rows = await db
    .select({
      id: label.id,
      projectId: label.projectId,
      name: label.name,
      color: label.color,
      place: { projectId: label.projectId },
    })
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

/** Templates belong to a person instead of a project. */
export const canUseTemplate = (userId: string) =>
  or(eq(boardTemplate.ownerId, userId), boardTemplate.isShared)

export async function requireTemplate(userId: string, templateId: string) {
  const rows = await db
    .select({ id: boardTemplate.id, setup: boardTemplate.setup })
    .from(boardTemplate)
    .where(and(eq(boardTemplate.id, templateId), canUseTemplate(userId)))
  return found(rows, "Template")
}

export async function requireOwnTemplate(userId: string, templateId: string) {
  const rows = await db
    .select({ id: boardTemplate.id })
    .from(boardTemplate)
    .where(and(eq(boardTemplate.id, templateId), eq(boardTemplate.ownerId, userId)))
  return found(rows, "Template")
}
