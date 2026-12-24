import { z } from "zod"
import { requiredText } from "@/lib/validation"
import { LABEL_COLORS } from "./colors"

const labelFields = { name: requiredText("Name", 40), color: z.enum(LABEL_COLORS) }
const labelId = z.uuid()

export const createLabelSchema = z.object({ projectId: z.uuid(), ...labelFields })
export const createLabelOnCardSchema = z.object({ cardId: z.uuid(), ...labelFields })
export const updateLabelSchema = z.object({ labelId, ...labelFields })
export const deleteLabelSchema = z.object({ labelId })
export const setCardLabelSchema = z.object({ cardId: z.uuid(), labelId, attached: z.boolean() })
