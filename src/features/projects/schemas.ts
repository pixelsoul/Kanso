import { z } from "zod"
import { requiredText } from "@/lib/validation"

const name = requiredText("Name", 80)
const projectId = z.uuid()

export const createProjectSchema = z.object({
  name,
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z][A-Z0-9]{0,5}$/, "Key must be 1 to 6 letters or digits, starting with a letter."),
})
export const renameProjectSchema = z.object({ projectId, name })
export const moveProjectSchema = z.object({
  projectId,
  /** The project it should be placed before, or null for the end. */
  beforeProjectId: z.uuid().nullable(),
})
export const setFavoriteSchema = z.object({ projectId, isFavorite: z.boolean() })
export const deleteProjectSchema = z.object({ projectId })
