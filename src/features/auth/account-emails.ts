import { addMinutes } from "date-fns"
import { db, type Transaction } from "@/db"
import type { Message } from "@/features/email/message"
import { queueEmails } from "@/features/email/outbox"
import { isEmailOn } from "@/features/email/queries"
import { resetPath } from "@/features/people/reset-token"
import { APP_NAME } from "@/lib/app"
import { confirmPath } from "./confirm-path"

export const RESET_EMAIL_MINUTES = 60

const IGNORE = "If you didn't ask for this, you can ignore this email."
const openApp = { label: `Open ${APP_NAME}`, path: "/" }

type AccountEmail = Omit<Message, "isAboutAccount"> & { address?: string; expiresAt?: Date }

const queue = (tx: Transaction, userId: string, { address, expiresAt, ...message }: AccountEmail) =>
  queueEmails(tx, [{ userId, address, expiresAt, message: { ...message, isAboutAccount: true } }])

/** Says nothing when email is off, so nobody can find out here who has an account. */
export async function sendResetEmail(userId: string, token: string) {
  if (!(await isEmailOn())) return
  await db.transaction((tx) =>
    queue(tx, userId, {
      heading: `Reset your ${APP_NAME} password`,
      text: `This link lets you choose a new password. It works once, for an hour. ${IGNORE}`,
      button: { label: "Choose a new password", path: resetPath(token) },
      expiresAt: addMinutes(new Date(), RESET_EMAIL_MINUTES),
    }),
  )
}

type Confirmation = { userId: string; email: string; token: string; expiresAt: Date }

export const queueConfirmation = (
  tx: Transaction,
  { userId, email, token, expiresAt }: Confirmation,
) =>
  queue(tx, userId, {
    heading: "Confirm your email address",
    text: `This shows ${APP_NAME} that ${email} is your address. The link works for a day. ${IGNORE}`,
    button: { label: "Confirm address", path: confirmPath(token) },
    address: email,
    expiresAt,
  })

/** To the earlier address, in case someone else did it. */
export const queueAddressChanged = (
  tx: Transaction,
  userId: string,
  { from, to }: { from: string; to: string },
) =>
  queue(tx, userId, {
    heading: `Your ${APP_NAME} account has a new email address`,
    text: `You now sign in with ${to} instead of ${from}. If this wasn't you, tell the person who runs your ${APP_NAME} server right away.`,
    button: openApp,
    address: from,
  })
