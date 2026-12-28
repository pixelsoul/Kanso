import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { comment } from "@/db/schema"
import { record } from "@/features/activity/record"
import { currentVia } from "@/features/activity/via"
import { notifyAboutCard } from "@/features/notifications/notify"
import { requireCard } from "@/features/projects/access"
import { AppError, NotFoundError } from "@/lib/errors"
import type { createCommentSchema, deleteCommentSchema } from "./schemas"

export async function createComment(userId: string, input: z.output<typeof createCommentSchema>) {
  const { place } = await requireCard(userId, input.cardId)
  await db.transaction(async (tx) => {
    await tx.insert(comment).values({ ...input, authorId: userId, via: currentVia() })
    await record(tx, userId, place, { type: "comment.created" })
    await notifyAboutCard(tx, userId, input.cardId, { kind: "commented", body: input.body })
  })
}

export async function deleteComment(
  userId: string,
  { commentId }: z.output<typeof deleteCommentSchema>,
) {
  const found = await db.query.comment.findFirst({ where: eq(comment.id, commentId) })
  if (!found) throw new NotFoundError("Comment")
  const { place } = await requireCard(userId, found.cardId)
  if (found.authorId !== userId) throw new AppError("You can only delete your own comments.")
  await db.transaction(async (tx) => {
    await tx.delete(comment).where(eq(comment.id, commentId))
    await record(tx, userId, place, { type: "comment.deleted" })
  })
}
