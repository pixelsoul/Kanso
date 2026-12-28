import { randomBytes } from "node:crypto"
import { addDays } from "date-fns"
import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { projectInvite } from "@/db/schema"
import { record } from "@/features/activity/record"
import { notifyAboutJoining } from "@/features/notifications/notify"
import { requireInvite, requireProjectAdmin } from "@/features/projects/access"
import { addMember } from "./add-member"
import type { createInviteSchema, deleteInviteSchema, joinProjectSchema } from "./schemas"

const VALID_DAYS = 7

/** Creates the project's invite link. An existing link is replaced and stops working. */
export async function createInvite(
  userId: string,
  { projectId }: z.output<typeof createInviteSchema>,
) {
  const { place } = await requireProjectAdmin(userId, projectId)
  const values = {
    token: randomBytes(32).toString("base64url"),
    expiresAt: addDays(new Date(), VALID_DAYS),
  }
  await db.transaction(async (tx) => {
    await tx
      .insert(projectInvite)
      .values({ projectId, ...values })
      .onConflictDoUpdate({ target: projectInvite.projectId, set: values })
    await record(tx, userId, place, { type: "invite.created" })
  })
}

export async function deleteInvite(
  userId: string,
  { projectId }: z.output<typeof deleteInviteSchema>,
) {
  const { place } = await requireProjectAdmin(userId, projectId)
  await db.transaction(async (tx) => {
    await tx.delete(projectInvite).where(eq(projectInvite.projectId, projectId))
    await record(tx, userId, place, { type: "invite.deleted" })
  })
}

/** Someone who is already a member keeps their role. */
export async function joinProject(userId: string, { token }: z.output<typeof joinProjectSchema>) {
  const { projectId } = await requireInvite(token)
  await db.transaction(async (tx) => {
    const isNew = await addMember(tx, { projectId, userId })
    if (!isNew) return
    await record(tx, userId, { projectId }, { type: "member.joined" })
    await notifyAboutJoining(tx, userId, projectId)
  })
  return { projectId }
}
