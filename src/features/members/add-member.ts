import { asc, eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { projectMember, user } from "@/db/schema"
import { positionAtStart } from "@/lib/position"

/** The user's projects in their own order. Locks it, so two changes at once can't clash. */
export async function lockProjectOrder(tx: Transaction, userId: string) {
  await tx.select({ id: user.id }).from(user).where(eq(user.id, userId)).for("no key update")
  return tx
    .select({ id: projectMember.projectId, position: projectMember.position })
    .from(projectMember)
    .where(eq(projectMember.userId, userId))
    .orderBy(asc(projectMember.position))
}

type NewMember = Pick<typeof projectMember.$inferInsert, "projectId" | "userId" | "role">

/** The project goes to the top of their home page. Someone who is already a member stays as is, and false is returned. */
export async function addMember(tx: Transaction, member: NewMember) {
  const position = positionAtStart(await lockProjectOrder(tx, member.userId))
  const added = await tx
    .insert(projectMember)
    .values({ ...member, position })
    .onConflictDoNothing()
    .returning({ id: projectMember.userId })
  return added.length > 0
}
