import { z } from "zod"
import { requiredText } from "@/lib/validation"

export const createAccessKeySchema = z.object({
  name: requiredText("Name", 40),
  canWrite: z.boolean(),
})
export const deleteAccessKeySchema = z.object({ keyId: z.uuid() })
