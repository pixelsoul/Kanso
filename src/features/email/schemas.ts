import { z } from "zod"
import { requiredText } from "@/lib/validation"
import { ENCRYPTIONS } from "./connection"

const shared = {
  fromName: requiredText("Sender name", 100).regex(/^[^\r\n]*$/, "Sender name has to be one line."),
  fromAddress: z.email("Enter a sender address, such as kanso@example.com."),
  /** Empty keeps the one that is saved. */
  secret: z.string().trim().max(1_000),
}

const PORT_ERROR = "Port has to be a number from 1 to 65535."

export const saveEmailSettingsSchema = z.discriminatedUnion("provider", [
  z.object({ provider: z.literal("resend"), ...shared }),
  z.object({
    provider: z.literal("smtp"),
    ...shared,
    host: requiredText("Server", 253).regex(
      /^[\w.:-]+$/,
      "Enter only the server's name, such as smtp.example.com.",
    ),
    port: z.coerce.number(PORT_ERROR).int(PORT_ERROR).min(1, PORT_ERROR).max(65_535, PORT_ERROR),
    encryption: z.enum(ENCRYPTIONS),
    username: z.string().trim().max(320),
  }),
])
export const setEmailEnabledSchema = z.object({ isEnabled: z.boolean() })
