import { z } from "zod"
import { requiredText } from "@/lib/validation"

export const renameUserSchema = z.object({ name: requiredText("Name", 80) })
