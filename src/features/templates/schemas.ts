import { z } from "zod"
import { requiredText } from "@/lib/validation"
import { BUILT_IN_IDS } from "./built-in"

const name = requiredText("Name", 80)
const templateId = z.uuid()

/** Either one that comes with the app or one somebody saved. */
export const anyTemplateIdSchema = z.union([z.enum(BUILT_IN_IDS), templateId])

export const saveTemplateSchema = z.object({
  boardId: z.uuid(),
  name,
  isShared: z.boolean(),
  /** Whether to overwrite the user's template with this name. */
  replace: z.boolean(),
})
export const updateTemplateSchema = z.object({
  templateId,
  name: name.optional(),
  isShared: z.boolean().optional(),
})
export const deleteTemplateSchema = z.object({ templateId })
