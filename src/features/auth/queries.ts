import { and, eq, gt, sql } from "drizzle-orm"
import { db } from "@/db"
import { emailConfirmation, user } from "@/db/schema"

const isValid = gt(emailConfirmation.expiresAt, sql`now()`)

/** The address a link confirms, or null when the link isn't valid (any more). */
export async function findConfirmation(token: string) {
  const found = await db.query.emailConfirmation.findFirst({
    columns: { email: true },
    where: and(eq(emailConfirmation.token, token), isValid),
  })
  return found ?? null
}

/** The address still to be confirmed: a new one, or else that of the account. Null if there is none. */
export async function getUnconfirmedEmail(userId: string) {
  const [found] = await db
    .select({
      email: user.email,
      isConfirmed: user.emailVerified,
      waiting: emailConfirmation.email,
    })
    .from(user)
    .leftJoin(emailConfirmation, and(eq(emailConfirmation.userId, user.id), isValid))
    .where(eq(user.id, userId))
  if (!found) return null
  if (found.waiting && found.waiting !== found.email) return { email: found.waiting, isNew: true }
  return found.isConfirmed ? null : { email: found.email, isNew: false }
}
