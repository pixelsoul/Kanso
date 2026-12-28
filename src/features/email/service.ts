import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { emailSettings, user } from "@/db/schema"
import { requireServerAdmin } from "@/features/projects/access"
import { APP_NAME } from "@/lib/app"
import { AppError } from "@/lib/errors"
import { isSameAccount, type Connection } from "./connection"
import { errorText } from "./error-text"
import { clearOutbox, retryAllEmails } from "./outbox"
import type { saveEmailSettingsSchema, setEmailEnabledSchema } from "./schemas"
import { encryptSecret } from "./secret"
import { sendMessage } from "./send"

async function requireEmailSettings() {
  const settings = await db.query.emailSettings.findFirst()
  if (!settings) throw new AppError("Set up email first.")
  return settings
}

/** The secret to save, encrypted. Leaving it out keeps the earlier one, but only for the same account. */
async function secretFor(connection: Connection, entered: string) {
  if (connection.provider === "smtp" && !connection.username) return null
  if (entered) return encryptSecret(entered)
  const saved = await db.query.emailSettings.findFirst()
  if (saved?.secret && isSameAccount(saved.connection, connection)) return saved.secret
  throw new AppError(
    connection.provider === "resend" ? "Enter the API key." : "Enter the password.",
  )
}

export async function saveEmailSettings(
  userId: string,
  { fromName, fromAddress, secret, ...connection }: z.output<typeof saveEmailSettingsSchema>,
) {
  await requireServerAdmin(userId)
  const values = {
    connection,
    fromName,
    fromAddress,
    secret: await secretFor(connection, secret),
  }
  await db.transaction(async (tx) => {
    await tx
      .insert(emailSettings)
      .values(values)
      .onConflictDoUpdate({ target: emailSettings.id, set: { ...values, updatedAt: new Date() } })
    await retryAllEmails(tx)
  })
}

/** What was waiting is not sent later, when it is on again. */
export async function setEmailEnabled(
  userId: string,
  { isEnabled }: z.output<typeof setEmailEnabledSchema>,
) {
  await requireServerAdmin(userId)
  await db.transaction(async (tx) => {
    await tx.update(emailSettings).set({ isEnabled })
    if (!isEnabled) await clearOutbox(tx)
  })
}

export async function deleteEmailSettings(userId: string) {
  await requireServerAdmin(userId)
  await db.transaction(async (tx) => {
    await tx.delete(emailSettings)
    await clearOutbox(tx)
  })
}

/** Sends one to the admin right away, so they see what goes wrong. */
export async function sendTestEmail(userId: string) {
  await requireServerAdmin(userId)
  const settings = await requireEmailSettings()
  const [{ email }] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId))
  try {
    await sendMessage(settings, email, {
      heading: `${APP_NAME} can send email`,
      text: "This is a test from your server settings. If you can read it, everything works.",
      button: { label: `Open ${APP_NAME}`, path: "/" },
      isAboutAccount: true,
    })
  } catch (error) {
    throw new AppError(`The test email wasn't sent. ${errorText(error)}`)
  }
  return { email }
}
