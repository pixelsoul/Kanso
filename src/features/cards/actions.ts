"use server"

import { authedAction } from "@/lib/action"
import * as archive from "./archive-service"
import * as comments from "./comment-service"
import * as schemas from "./schemas"
import * as cards from "./service"
import * as subtasks from "./subtask-service"

export const createCard = authedAction(schemas.createCardSchema, cards.createCard)
export const updateCard = authedAction(schemas.updateCardSchema, cards.updateCard)
export const moveCard = authedAction(schemas.moveCardSchema, cards.moveCard)
export const setCardArchived = authedAction(schemas.setCardArchivedSchema, archive.setCardArchived)
export const archiveColumn = authedAction(schemas.archiveColumnSchema, archive.archiveColumn)
export const deleteCard = authedAction(schemas.deleteCardSchema, cards.deleteCard)
export const markCardsSeen = authedAction(schemas.markCardsSeenSchema, cards.markCardsSeen)

export const createSubtask = authedAction(schemas.createSubtaskSchema, subtasks.createSubtask)
export const updateSubtask = authedAction(schemas.updateSubtaskSchema, subtasks.updateSubtask)
export const deleteSubtask = authedAction(schemas.deleteSubtaskSchema, subtasks.deleteSubtask)

export const createComment = authedAction(schemas.createCommentSchema, comments.createComment)
export const deleteComment = authedAction(schemas.deleteCommentSchema, comments.deleteComment)
