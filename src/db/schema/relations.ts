import { relations } from "drizzle-orm"
import { activity } from "./activity"
import { serverAdmin, user } from "./auth"
import { avatar } from "./avatar"
import {
  attachment,
  board,
  boardColumn,
  card,
  cardLabel,
  comment,
  label,
  project,
  projectMember,
  subtask,
} from "./kanban"

export const userRelations = relations(user, ({ one }) => ({
  avatar: one(avatar),
  serverAdmin: one(serverAdmin),
}))

export const serverAdminRelations = relations(serverAdmin, ({ one }) => ({
  user: one(user, { fields: [serverAdmin.userId], references: [user.id] }),
}))

export const avatarRelations = relations(avatar, ({ one }) => ({
  user: one(user, { fields: [avatar.userId], references: [user.id] }),
}))

export const projectRelations = relations(project, ({ many }) => ({
  members: many(projectMember),
  boards: many(board),
  labels: many(label),
}))

export const projectMemberRelations = relations(projectMember, ({ one }) => ({
  project: one(project, { fields: [projectMember.projectId], references: [project.id] }),
  user: one(user, { fields: [projectMember.userId], references: [user.id] }),
}))

export const boardRelations = relations(board, ({ one, many }) => ({
  project: one(project, { fields: [board.projectId], references: [project.id] }),
  columns: many(boardColumn),
}))

export const boardColumnRelations = relations(boardColumn, ({ one, many }) => ({
  board: one(board, { fields: [boardColumn.boardId], references: [board.id] }),
  cards: many(card),
}))

export const cardRelations = relations(card, ({ one, many }) => ({
  column: one(boardColumn, { fields: [card.columnId], references: [boardColumn.id] }),
  createdBy: one(user, { fields: [card.createdById], references: [user.id], relationName: "createdBy" }),
  assignee: one(user, { fields: [card.assigneeId], references: [user.id], relationName: "assignee" }),
  cardLabels: many(cardLabel),
  subtasks: many(subtask),
  comments: many(comment),
  attachments: many(attachment),
}))

export const labelRelations = relations(label, ({ one, many }) => ({
  project: one(project, { fields: [label.projectId], references: [project.id] }),
  cardLabels: many(cardLabel),
}))

export const cardLabelRelations = relations(cardLabel, ({ one }) => ({
  card: one(card, { fields: [cardLabel.cardId], references: [card.id] }),
  label: one(label, { fields: [cardLabel.labelId], references: [label.id] }),
}))

export const subtaskRelations = relations(subtask, ({ one }) => ({
  card: one(card, { fields: [subtask.cardId], references: [card.id] }),
}))

export const attachmentRelations = relations(attachment, ({ one }) => ({
  card: one(card, { fields: [attachment.cardId], references: [card.id] }),
}))

export const activityRelations = relations(activity, ({ one }) => ({
  actor: one(user, { fields: [activity.actorId], references: [user.id] }),
  board: one(board, { fields: [activity.boardId], references: [board.id] }),
  card: one(card, { fields: [activity.cardId], references: [card.id] }),
}))

export const commentRelations = relations(comment, ({ one }) => ({
  card: one(card, { fields: [comment.cardId], references: [card.id] }),
  author: one(user, { fields: [comment.authorId], references: [user.id] }),
}))
