import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { project, projectMember } from "@/db/schema"
import { requireProjectAdmin } from "./access"
import type { createProjectSchema, deleteProjectSchema, renameProjectSchema } from "./schemas"

export async function createProject(userId: string, input: z.output<typeof createProjectSchema>) {
  return db.transaction(async (tx) => {
    const [created] = await tx.insert(project).values(input).returning({ id: project.id })
    await tx.insert(projectMember).values({ projectId: created.id, userId, role: "admin" })
    return created
  })
}

export async function renameProject(
  userId: string,
  { projectId, name }: z.output<typeof renameProjectSchema>,
) {
  await requireProjectAdmin(userId, projectId)
  await db.update(project).set({ name }).where(eq(project.id, projectId))
}

export async function deleteProject(
  userId: string,
  { projectId }: z.output<typeof deleteProjectSchema>,
) {
  await requireProjectAdmin(userId, projectId)
  await db.delete(project).where(eq(project.id, projectId))
}
