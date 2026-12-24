import { z } from "zod"
import { LABEL_COLORS } from "@/features/labels/colors"
import { requiredText } from "@/lib/validation"

const name = requiredText("Name", 60)
const columnId = z.uuid()

export const createColumnSchema = z.object({ boardId: z.uuid(), name })
export const updateColumnSchema = z.object({
  columnId,
  name: name.optional(),
  color: z.enum(LABEL_COLORS).optional(),
  isDone: z.boolean().optional(),
})
export const moveColumnSchema = z.object({ columnId, beforeColumnId: z.uuid().nullable() })
export const deleteColumnSchema = z.object({ columnId })
