import { z } from "zod"
import { requiredText } from "@/lib/validation"
import { PRIORITIES } from "./priorities"

const cardId = z.uuid()
const title = requiredText("Title", 200)

const details = {
  description: z.string().max(20_000, "Description is too long.").optional(),
  priority: z.enum(PRIORITIES).optional(),
  dueDate: z.iso.date().nullable().optional(),
  assigneeId: z.string().max(100).nullable().optional(),
}

export const createCardSchema = z.object({
  columnId: z.uuid(),
  title,
  ...details,
  /** Of the column. At the bottom unless this says otherwise. */
  place: z.enum(["top", "bottom"]).optional(),
  labelIds: z.array(z.uuid()).max(100).optional(),
})
export const updateCardSchema = z.object({
  cardId,
  title: title.optional(),
  ...details,
})
export const moveCardSchema = z.object({
  cardId,
  columnId: z.uuid(),
  beforeCardId: z.uuid().nullable(),
})
export const setCardArchivedSchema = z.object({ cardId, isArchived: z.boolean() })
export const archiveColumnSchema = z.object({ columnId: z.uuid() })
export const deleteCardSchema = z.object({ cardId })
export const markCardsSeenSchema = z.object({ cardIds: z.array(cardId).min(1).max(1_000) })

export const createSubtaskSchema = z.object({ cardId, title })
export const updateSubtaskSchema = z.object({ subtaskId: z.uuid(), isDone: z.boolean() })
export const deleteSubtaskSchema = z.object({ subtaskId: z.uuid() })

export const createCommentSchema = z.object({ cardId, body: requiredText("Comment", 5_000) })
export const deleteCommentSchema = z.object({ commentId: z.uuid() })
