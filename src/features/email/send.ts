import type { emailSettings } from "@/db/schema"
import type { Message } from "./message"
import { subjectOf } from "./message"
import { renderHtml, renderText } from "./render"
import { decryptSecret } from "./secret"
import { sendWithResend } from "./send-with-resend"
import { sendWithSmtp } from "./send-with-smtp"

export type Mail = {
  from: { name: string; address: string }
  to: string
  subject: string
  text: string
  html: string
  headers: Record<string, string>
}

type Settings = Pick<
  typeof emailSettings.$inferSelect,
  "connection" | "secret" | "fromName" | "fromAddress"
>

/** Hands one email to the mail server or service. Throws when it isn't accepted. */
export async function sendMessage(settings: Settings, to: string, message: Message) {
  const { connection } = settings
  const secret = settings.secret === null ? null : await decryptSecret(settings.secret)
  const mail: Mail = {
    from: { name: settings.fromName, address: settings.fromAddress },
    to,
    subject: subjectOf(message),
    text: renderText(message),
    html: renderHtml(message),
    // Keeps "out of office" replies from coming back.
    headers: { "Auto-Submitted": "auto-generated" },
  }
  if (connection.provider === "resend") await sendWithResend(secret, mail)
  else await sendWithSmtp(connection, secret, mail)
}
