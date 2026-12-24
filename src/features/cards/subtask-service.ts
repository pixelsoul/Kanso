import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { subtask } from "@/db/schema"
import { requireCard } from "@/features/projects/access"
import { NotFoundError } from "@/lib/errors"
import type { createSubtaskSchema, deleteSubtaskSchema, updateSubtaskSchema } from "./schemas"

async function requireSubtask(userId: string, subtaskId: string) {
  const found = await db.query.subtask.findFirst({ where: eq(subtask.id, subtaskId) })
  if (!found) throw new NotFoundError("Subtask")
  await requireCard(userId, found.cardId)
}

export async function createSubtask(userId: string, input: z.output<typeof createSubtaskSchema>) {
  await requireCard(userId, input.cardId)
  await db.insert(subtask).values(input)
}

export async function updateSubtask(
  userId: string,
  { subtaskId, isDone }: z.output<typeof updateSubtaskSchema>,
) {
  await requireSubtask(userId, subtaskId)
  await db.update(subtask).set({ isDone }).where(eq(subtask.id, subtaskId))
}

export async function deleteSubtask(
  userId: string,
  { subtaskId }: z.output<typeof deleteSubtaskSchema>,
) {
  await requireSubtask(userId, subtaskId)
  await db.delete(subtask).where(eq(subtask.id, subtaskId))
}
