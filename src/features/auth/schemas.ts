import { z } from "zod"
import { requiredText } from "@/lib/validation"

export const renameUserSchema = z.object({ name: requiredText("Name", 80) })

export const changeEmailSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your current password.").max(1_000),
})
export const confirmEmailSchema = z.object({ token: z.string().min(1).max(100) })
