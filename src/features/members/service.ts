import { and, eq } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { card, project, projectInvite, projectMember } from "@/db/schema"
import { requireProject, requireProjectAdmin } from "@/features/projects/access"
import { AppError, NotFoundError } from "@/lib/errors"
import type { removeMemberSchema, setMemberRoleSchema } from "./schemas"

const isMembership = (projectId: string, memberId: string) =>
  and(eq(projectMember.projectId, projectId), eq(projectMember.userId, memberId))

/**
 * Makes sure an admin is left without this member. Locks the project, so two admins stepping down
 * at once can't leave it without one.
 */
async function requireOtherAdmin(tx: Transaction, projectId: string, memberId: string) {
  await tx.select({ id: project.id }).from(project).where(eq(project.id, projectId)).for("update")
  const members = await tx
    .select({ id: projectMember.userId, role: projectMember.role })
    .from(projectMember)
    .where(eq(projectMember.projectId, projectId))
  if (!members.some((member) => member.id === memberId)) throw new NotFoundError("Member")
  if (!members.some((member) => member.id !== memberId && member.role === "admin")) {
    throw new AppError("A project needs an admin. Make someone else an admin first.")
  }
}

export async function setMemberRole(
  userId: string,
  { projectId, memberId, role }: z.output<typeof setMemberRoleSchema>,
) {
  await requireProjectAdmin(userId, projectId)
  await db.transaction(async (tx) => {
    if (role !== "admin") await requireOtherAdmin(tx, projectId, memberId)
    await tx.update(projectMember).set({ role }).where(isMembership(projectId, memberId))
  })
}

/** Admins can remove anyone. Everyone can remove themselves, which is how you leave a project. */
export async function removeMember(
  userId: string,
  { projectId, memberId }: z.output<typeof removeMemberSchema>,
) {
  const isLeaving = memberId === userId
  await (isLeaving ? requireProject : requireProjectAdmin)(userId, projectId)
  await db.transaction(async (tx) => {
    await requireOtherAdmin(tx, projectId, memberId)
    await tx.delete(projectMember).where(isMembership(projectId, memberId))
    await tx
      .update(card)
      .set({ assigneeId: null })
      .where(and(eq(card.projectId, projectId), eq(card.assigneeId, memberId)))
    // Someone who was removed may still have the link, and could join again with it.
    if (!isLeaving) await tx.delete(projectInvite).where(eq(projectInvite.projectId, projectId))
  })
}
