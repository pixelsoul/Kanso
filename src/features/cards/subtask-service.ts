import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { subtask } from "@/db/schema"
import { record } from "@/features/activity/record"
import { runAutomations } from "@/features/automations/run"
import { requireCard } from "@/features/projects/access"
import { NotFoundError } from "@/lib/errors"
import { addSubtask, checkSubtask, lockCard } from "./change-card"
import type { createSubtaskSchema, deleteSubtaskSchema, updateSubtaskSchema } from "./schemas"

async function requireSubtask(userId: string, subtaskId: string) {
  const found = await db.query.subtask.findFirst({ where: eq(subtask.id, subtaskId) })
  if (!found) throw new NotFoundError("Subtask")
  const { place } = await requireCard(userId, found.cardId)
  return { ...found, place }
}

export async function createSubtask(userId: string, input: z.output<typeof createSubtaskSchema>) {
  const card = await requireCard(userId, input.cardId)
  await db.transaction((tx) => addSubtask(tx, userId, card, input.title))
}

export async function updateSubtask(
  userId: string,
  { subtaskId, isDone }: z.output<typeof updateSubtaskSchema>,
) {
  const found = await requireSubtask(userId, subtaskId)
  await db.transaction(async (tx) => {
    // Locked, so of two people finishing the last two subtasks at once, one sees that all are done.
    const card = await lockCard(tx, found.cardId)
    const isLast = await checkSubtask(tx, userId, card, found, isDone)
    if (isLast) await runAutomations(tx, userId, card.id, [{ type: "subtasksDone" }])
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
