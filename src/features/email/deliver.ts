import { errorText } from "./error-text"
import { noteFailure, removeEmail, removeOldEmails, takeNextEmail } from "./outbox"
import { getActiveSettings } from "./queries"
import { sendMessage } from "./send"

/** Sends everything that is due, one at a time to stay within the limits of mail services. */
export async function deliverEmails() {
  await removeOldEmails()
  while (true) {
    // Read again for each email, so it stops as soon as an admin turns email off.
    const settings = await getActiveSettings()
    const email = settings && (await takeNextEmail())
    if (!email) return
    try {
      await sendMessage(settings, email.to, email.message)
    } catch (error) {
      await noteFailure(email.id, errorText(error))
      continue
    }
    await removeEmail(email.id)
  }
}
