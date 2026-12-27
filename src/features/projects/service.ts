import { and, eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { card, project, projectMember } from "@/db/schema"
import { record } from "@/features/activity/record"
import { deleteWithFiles } from "@/features/attachments/service"
import { addMember, lockProjectOrder } from "@/features/members/add-member"
import { positionBefore } from "@/lib/position"
import { requireProject, requireProjectAdmin } from "./access"
import type {
  createProjectSchema,
  deleteProjectSchema,
  moveProjectSchema,
  renameProjectSchema,
  setFavoriteSchema,
} from "./schemas"

const isOwnMembership = (userId: string, projectId: string) =>
  and(eq(projectMember.userId, userId), eq(projectMember.projectId, projectId))

export async function createProject(userId: string, input: z.output<typeof createProjectSchema>) {
  return db.transaction(async (tx) => {
    const [created] = await tx.insert(project).values(input).returning({ id: project.id })
    await addMember(tx, { projectId: created.id, userId, role: "admin" })
    await record(tx, userId, { projectId: created.id }, { type: "project.created" })
    return created
  })
}

export async function renameProject(
  userId: string,
  { projectId, name }: z.output<typeof renameProjectSchema>,
) {
  const before = await requireProjectAdmin(userId, projectId)
  if (before.name === name) return
  await db.transaction(async (tx) => {
    await tx.update(project).set({ name }).where(eq(project.id, projectId))
    await record(tx, userId, before.place, { type: "project.renamed", from: before.name, to: name })
  })
}

/** Changes only this person's own order, not that of other members. */
export async function moveProject(
  userId: string,
  { projectId, beforeProjectId }: z.output<typeof moveProjectSchema>,
) {
  await requireProject(userId, projectId)
  await db.transaction(async (tx) => {
    const order = await lockProjectOrder(tx, userId)
    const position = positionBefore(order, projectId, beforeProjectId)
    await tx.update(projectMember).set({ position }).where(isOwnMembership(userId, projectId))
  })
}

export async function setFavorite(
  userId: string,
  { projectId, isFavorite }: z.output<typeof setFavoriteSchema>,
) {
  await requireProject(userId, projectId)
  await db.update(projectMember).set({ isFavorite }).where(isOwnMembership(userId, projectId))
}

export async function deleteProject(
  userId: string,
  { projectId }: z.output<typeof deleteProjectSchema>,
) {
  await requireProjectAdmin(userId, projectId)
  await deleteWithFiles(eq(card.projectId, projectId), (tx) =>
    tx.delete(project).where(eq(project.id, projectId)),
  )
}
