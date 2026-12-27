import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { subtask } from "@/db/schema"
import { record } from "@/features/activity/record"
import { requireCard } from "@/features/projects/access"
import { NotFoundError } from "@/lib/errors"
import type { createSubtaskSchema, deleteSubtaskSchema, updateSubtaskSchema } from "./schemas"

async function requireSubtask(userId: string, subtaskId: string) {
  const found = await db.query.subtask.findFirst({ where: eq(subtask.id, subtaskId) })
  if (!found) throw new NotFoundError("Subtask")
  const { place } = await requireCard(userId, found.cardId)
  return { ...found, place }
}

export async function createSubtask(userId: string, input: z.output<typeof createSubtaskSchema>) {
  const { place } = await requireCard(userId, input.cardId)
  await db.transaction(async (tx) => {
    await tx.insert(subtask).values(input)
    await record(tx, userId, place, { type: "subtask.created", name: input.title })
  })
}

export async function updateSubtask(
  userId: string,
  { subtaskId, isDone }: z.output<typeof updateSubtaskSchema>,
) {
  const found = await requireSubtask(userId, subtaskId)
  if (found.isDone === isDone) return
  await db.transaction(async (tx) => {
    await tx.update(subtask).set({ isDone }).where(eq(subtask.id, subtaskId))
    await record(tx, userId, found.place, { type: "subtask.done", name: found.title, isDone })
  })
}

export async function deleteSubtask(
  userId: string,
  { subtaskId }: z.output<typeof deleteSubtaskSchema>,
) {
  const found = await requireSubtask(userId, subtaskId)
  await db.transaction(async (tx) => {
    await tx.delete(subtask).where(eq(subtask.id, subtaskId))
    await record(tx, userId, found.place, { type: "subtask.deleted", name: found.title })
  })
}
