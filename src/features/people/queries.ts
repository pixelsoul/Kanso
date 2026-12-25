import { and, asc, eq, gt, sql } from "drizzle-orm"
import { db } from "@/db"
import { user, verification } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"
import { resetIdentifier } from "./reset-token"

/** Everyone with an account. Only for server admins: this does not check access. */
export async function listPeople() {
  const people = await db.query.user.findMany({
    columns: { ...PERSON.columns, email: true },
    with: { ...PERSON.with, serverAdmin: { columns: { userId: true } } },
    orderBy: asc(sql`lower(${user.name})`),
  })
  return people.map(({ serverAdmin, ...person }) => ({
    ...person,
    isServerAdmin: serverAdmin !== null,
  }))
}

/** Whose password a reset link is for, or null when the link isn't valid (any more). */
export async function findResetPerson(token: string) {
  const [found] = await db
    .select({ email: user.email })
    .from(verification)
    .innerJoin(user, eq(user.id, verification.value))
    .where(
      and(
        eq(verification.identifier, resetIdentifier(token)),
        gt(verification.expiresAt, sql`now()`),
      ),
    )
  return found ?? null
}

export type Person = Awaited<ReturnType<typeof listPeople>>[number]
