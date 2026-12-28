import { randomBytes } from "node:crypto"
import { verifyPassword } from "better-auth/crypto"
import { addDays, addMinutes } from "date-fns"
import { and, eq, gt, sql } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { account, emailConfirmation, user } from "@/db/schema"
import { isEmailOn } from "@/features/email/queries"
import { deleteResetLinks } from "@/features/people/delete-reset-links"
import { AppError, isUniqueViolation } from "@/lib/errors"
import { queueAddressChanged, queueConfirmation } from "./account-emails"
import { getUnconfirmedEmail } from "./queries"
import type { changeEmailSchema, confirmEmailSchema } from "./schemas"

// People change only their own account, so this needs no project access check.

const VALID_DAYS = 1
const PAUSE_MINUTES = 1
const TAKEN = "Another account already uses this address."

/** Emails a link that confirms an address. An earlier link is replaced and stops working. */
async function startConfirmation(tx: Transaction, userId: string, email: string) {
  const values = {
    email,
    token: randomBytes(32).toString("base64url"),
    expiresAt: addDays(new Date(), VALID_DAYS),
  }
  await tx
    .insert(emailConfirmation)
    .values({ userId, ...values })
    .onConflictDoUpdate({
      target: emailConfirmation.userId,
      set: { ...values, updatedAt: new Date() },
    })
  await queueConfirmation(tx, { userId, ...values })
}

/** Runs for every new account. Without email there is nothing to do. */
export async function confirmNewAccount(userId: string, email: string) {
  if (await isEmailOn()) await db.transaction((tx) => startConfirmation(tx, userId, email))
}

/** Keeps anyone from filling up a mailbox, which may not be their own. */
async function requirePause(tx: Transaction, userId: string) {
  await tx.select({ id: user.id }).from(user).where(eq(user.id, userId)).for("no key update")
  const latest = await tx.query.emailConfirmation.findFirst({
    columns: { updatedAt: true },
    where: eq(emailConfirmation.userId, userId),
  })
  if (latest && addMinutes(latest.updatedAt, PAUSE_MINUTES) > new Date()) {
    throw new AppError("A link was sent just now. Wait a minute before asking for another one.")
  }
}

async function requireEmailOn() {
  if (!(await isEmailOn())) throw new AppError("This server doesn't send email.")
}

export async function resendConfirmation(userId: string) {
  await requireEmailOn()
  const unconfirmed = await getUnconfirmedEmail(userId)
  if (!unconfirmed) throw new AppError("Your address is already confirmed.")
  await db.transaction(async (tx) => {
    await requirePause(tx, userId)
    await startConfirmation(tx, userId, unconfirmed.email)
  })
  return { email: unconfirmed.email }
}

async function requirePassword(userId: string, password: string) {
  const login = await db.query.account.findFirst({
    columns: { password: true },
    where: and(eq(account.userId, userId), eq(account.providerId, "credential")),
  })
  if (!login?.password || !(await verifyPassword({ hash: login.password, password }))) {
    throw new AppError("Your current password isn't right.")
  }
}

/** The address of the account stays as it is until the link sent to the new one is used. */
export async function changeEmail(
  userId: string,
  { email, password }: z.output<typeof changeEmailSchema>,
) {
  await requireEmailOn()
  await requirePassword(userId, password)
  const owner = await db.query.user.findFirst({
    columns: { id: true },
    where: eq(user.email, email),
  })
  if (owner) throw new AppError(owner.id === userId ? "This is your address already." : TAKEN)
  await db.transaction(async (tx) => {
    await requirePause(tx, userId)
    await startConfirmation(tx, userId, email)
  })
}

/** Needs no session: the link may be opened on another device, and only its owner got it. */
export async function confirmEmail({ token }: z.output<typeof confirmEmailSchema>) {
  const sendsEmail = await isEmailOn()
  try {
    await db.transaction(async (tx) => {
      const [confirmed] = await tx
        .delete(emailConfirmation)
        .where(and(eq(emailConfirmation.token, token), gt(emailConfirmation.expiresAt, sql`now()`)))
        .returning({ userId: emailConfirmation.userId, email: emailConfirmation.email })
      if (!confirmed) throw new AppError("This link doesn't work any more.")
      const { userId, email } = confirmed
      const [before] = await tx.select({ email: user.email }).from(user).where(eq(user.id, userId))
      await tx.update(user).set({ email, emailVerified: true }).where(eq(user.id, userId))
      if (before.email === email) return
      // Whoever can read the earlier mailbox has no say over the account any more.
      await deleteResetLinks(tx, userId)
      if (sendsEmail) await queueAddressChanged(tx, userId, { from: before.email, to: email })
    })
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError(TAKEN)
    throw error
  }
}
