import { z } from "zod"
import { requiredText } from "@/lib/validation"

/** Without folders and characters that can't be seen, which could disguise what a file is. */
const cleanName = (name: string) => name.replace(/^.*[/\\]/, "").replace(/[\p{Cc}\p{Cf}]/gu, "")

export const uploadSchema = z.object({
  cardId: z.uuid(),
  name: z.string().transform(cleanName).pipe(requiredText("File name", 255)),
})
export const deleteAttachmentSchema = z.object({ attachmentId: z.uuid() })
