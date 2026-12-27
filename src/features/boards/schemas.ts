import { z } from "zod"
import { anyTemplateIdSchema } from "@/features/templates/schemas"
import { requiredText } from "@/lib/validation"

const name = requiredText("Name", 80)
const boardId = z.uuid()

export const createBoardSchema = z.object({
  projectId: z.uuid(),
  name,
  templateId: anyTemplateIdSchema.optional(),
})
export const updateBoardSchema = z.object({
  boardId,
  name: name.optional(),
  showDescriptions: z.boolean().optional(),
})
export const deleteBoardSchema = z.object({ boardId })
