import { randomBytes } from "node:crypto"
import { addDays } from "date-fns"
import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { projectInvite } from "@/db/schema"
import { requireInvite, requireProjectAdmin } from "@/features/projects/access"
import { addMember } from "./add-member"
import type { createInviteSchema, deleteInviteSchema, joinProjectSchema } from "./schemas"

const VALID_DAYS = 7

/** Creates the project's invite link. An existing link is replaced and stops working. */
export async function createInvite(
  userId: string,
  { projectId }: z.output<typeof createInviteSchema>,
) {
  await requireProjectAdmin(userId, projectId)
  const values = {
    token: randomBytes(32).toString("base64url"),
    expiresAt: addDays(new Date(), VALID_DAYS),
  }
  await db
    .insert(projectInvite)
    .values({ projectId, ...values })
    .onConflictDoUpdate({ target: projectInvite.projectId, set: values })
}

export async function deleteInvite(
  userId: string,
  { projectId }: z.output<typeof deleteInviteSchema>,
) {
  await requireProjectAdmin(userId, projectId)
  await db.delete(projectInvite).where(eq(projectInvite.projectId, projectId))
}

/** Someone who is already a member keeps their role. */
export async function joinProject(userId: string, { token }: z.output<typeof joinProjectSchema>) {
  const { projectId } = await requireInvite(token)
  await db.transaction((tx) => addMember(tx, { projectId, userId }))
  return { projectId }
}
