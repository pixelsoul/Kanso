import { and, asc, eq, gt, isNotNull, isNull, lt, lte, or, sql } from "drizzle-orm"
import { db, type Transaction } from "@/db"
import { emailOutbox, projectMember, user } from "@/db/schema"

/** The waits in between grow from a minute to about ten hours. */
export const MAX_ATTEMPTS = 6
const nextAttempt = sql`now() + interval '1 minute' * power(5, ${emailOutbox.attempts})`

type NewEmail = Pick<
  typeof emailOutbox.$inferInsert,
  "userId" | "projectId" | "address" | "message" | "expiresAt"
>

/** Do it in the transaction of the change, so nobody is told about something that didn't happen. */
export async function queueEmails(tx: Transaction, emails: NewEmail[]) {
  if (emails.length > 0) await tx.insert(emailOutbox).values(emails)
}

/** Takes the next email to send. If that is interrupted, it is taken again a while later. */
export async function takeNextEmail() {
  return db.transaction(async (tx) => {
    const [next] = await tx
      .select({
        id: emailOutbox.id,
        message: emailOutbox.message,
        to: sql<string>`coalesce(${emailOutbox.address}, ${user.email})`,
      })
      .from(emailOutbox)
      .innerJoin(user, eq(user.id, emailOutbox.userId))
      .leftJoin(
        projectMember,
        and(
          eq(projectMember.projectId, emailOutbox.projectId),
          eq(projectMember.userId, emailOutbox.userId),
        ),
      )
      .where(
        and(
          or(isNull(emailOutbox.projectId), isNotNull(projectMember.userId)),
          gt(emailOutbox.expiresAt, sql`now()`),
          lte(emailOutbox.nextAttemptAt, sql`now()`),
          lt(emailOutbox.attempts, MAX_ATTEMPTS),
        ),
      )
      .orderBy(asc(emailOutbox.nextAttemptAt), asc(emailOutbox.id))
      .limit(1)
      .for("update", { of: emailOutbox, skipLocked: true })
    if (!next) return null
    await tx
      .update(emailOutbox)
      .set({ attempts: sql`${emailOutbox.attempts} + 1`, nextAttemptAt: nextAttempt })
      .where(eq(emailOutbox.id, next.id))
    return next
  })
}

export async function removeEmail(id: number) {
  await db.delete(emailOutbox).where(eq(emailOutbox.id, id))
}

export async function noteFailure(id: number, error: string) {
  await db.update(emailOutbox).set({ error }).where(eq(emailOutbox.id, id))
}

export async function removeOldEmails() {
  await db.delete(emailOutbox).where(lte(emailOutbox.expiresAt, sql`now()`))
}

/** For when what was wrong may have been fixed. */
export async function retryAllEmails(tx: Transaction) {
  await tx
    .update(emailOutbox)
    .set({ attempts: 0, nextAttemptAt: sql`now()`, error: null })
    .where(gt(emailOutbox.attempts, 0))
}

export async function clearOutbox(tx: Transaction) {
  await tx.delete(emailOutbox)
}

/** How many emails couldn't be sent so far, and why the latest one failed. */
export async function getFailures() {
  const failed = await db
    .select({ error: emailOutbox.error })
    .from(emailOutbox)
    .where(isNotNull(emailOutbox.error))
    .orderBy(asc(emailOutbox.id))
  return { count: failed.length, error: failed.at(-1)?.error ?? null }
}
