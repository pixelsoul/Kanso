import type { Transaction } from "@/db"
import { db } from "@/db"
import { getFailures } from "./outbox"

/** With the encrypted password, so only for sending. Null when email is off or not set up. */
export async function getActiveSettings(source: Transaction | typeof db = db) {
  const settings = await source.query.emailSettings.findFirst()
  return settings?.isEnabled ? settings : null
}

export const isEmailOn = async () => (await getActiveSettings()) !== null

/** Call `requireServerAdmin` first. Tells whether there is a password, but not which. */
export async function getEmailSetup() {
  const settings = await db.query.emailSettings.findFirst()
  if (!settings) return null
  const { connection, secret, fromName, fromAddress, isEnabled } = settings
  return {
    connection,
    hasSecret: secret !== null,
    fromName,
    fromAddress,
    isEnabled,
    failures: await getFailures(),
  }
}

export type EmailSetup = NonNullable<Awaited<ReturnType<typeof getEmailSetup>>>
