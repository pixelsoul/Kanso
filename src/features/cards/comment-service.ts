import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { comment } from "@/db/schema"
import { record } from "@/features/activity/record"
import { runAutomations } from "@/features/automations/run"
import { requireCard } from "@/features/projects/access"
import { AppError, NotFoundError } from "@/lib/errors"
import { commentOnCard } from "./change-card"
import type { createCommentSchema, deleteCommentSchema } from "./schemas"

export async function createComment(userId: string, input: z.output<typeof createCommentSchema>) {
  const card = await requireCard(userId, input.cardId)
  await db.transaction(async (tx) => {
    await commentOnCard(tx, userId, card, input.body)
    await runAutomations(tx, userId, card.id, [{ type: "commented" }])
  })
}

export async function deleteComment(
  userId: string,
  { commentId }: z.output<typeof deleteCommentSchema>,
) {
  const found = await db.query.comment.findFirst({ where: eq(comment.id, commentId) })
  if (!found) throw new NotFoundError("Comment")
  const { place } = await requireCard(userId, found.cardId)
  // Nobody owns what an automation wrote, so any member can.
  if (found.authorId !== userId && !found.isAutomatic)
    throw new AppError("You can only delete your own comments.")
  await db.transaction(async (tx) => {
    await tx.delete(comment).where(eq(comment.id, commentId))
    await record(tx, userId, place, { type: "comment.deleted" })
  })
}
