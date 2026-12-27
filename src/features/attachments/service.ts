import { randomUUID } from "node:crypto"
import { eq, type SQL } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { attachment, boardColumn, card } from "@/db/schema"
import { requireAttachment, requireCard } from "@/features/projects/access"
import { AppError } from "@/lib/errors"
import { formatSize } from "./format-size"
import { maxFileBytes } from "./limits"
import type { deleteAttachmentSchema, uploadSchema } from "./schemas"
import { deleteFiles, saveFile } from "./storage"

export async function createAttachment(
  userId: string,
  { cardId, name }: z.output<typeof uploadSchema>,
  body: ReadableStream<Uint8Array>,
) {
  await requireCard(userId, cardId)
  const id = randomUUID()
  const bytes = maxFileBytes()
  const size = await saveFile(id, body, {
    bytes,
    error: () => new AppError(`Files can be at most ${formatSize(bytes)}.`),
  })
  try {
    if (size === 0) throw new AppError("That file is empty.")
    await db.insert(attachment).values({ id, cardId, name, size, uploadedById: userId })
  } catch (error) {
    await deleteFiles([id])
    throw error
  }
}

export async function deleteAttachment(
  userId: string,
  { attachmentId }: z.output<typeof deleteAttachmentSchema>,
) {
  await requireAttachment(userId, attachmentId)
  await deleteWithFiles(eq(attachment.id, attachmentId), () =>
    db.delete(attachment).where(eq(attachment.id, attachmentId)),
  )
}

/**
 * The database deletes the attachments of a card, column, board or project along with it, but not
 * their files. `where` says which attachments go, by their own, their card's or its column's fields.
 * Check access first: this does not.
 */
export async function deleteWithFiles(where: SQL, remove: () => Promise<unknown>) {
  const files = await db
    .select({ id: attachment.id })
    .from(attachment)
    .innerJoin(card, eq(card.id, attachment.cardId))
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .where(where)
  await remove()
  await deleteFiles(files.map(({ id }) => id))
}
