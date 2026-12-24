import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { comment } from "@/db/schema"
import { requireCard } from "@/features/projects/access"
import { AppError, NotFoundError } from "@/lib/errors"
import type { createCommentSchema, deleteCommentSchema } from "./schemas"

export async function createComment(userId: string, input: z.output<typeof createCommentSchema>) {
  await requireCard(userId, input.cardId)
  await db.insert(comment).values({ ...input, authorId: userId })
}

export async function deleteComment(
  userId: string,
  { commentId }: z.output<typeof deleteCommentSchema>,
) {
  const found = await db.query.comment.findFirst({ where: eq(comment.id, commentId) })
  if (!found) throw new NotFoundError("Comment")
  await requireCard(userId, found.cardId)
  if (found.authorId !== userId) throw new AppError("You can only delete your own comments.")
  await db.delete(comment).where(eq(comment.id, commentId))
}
