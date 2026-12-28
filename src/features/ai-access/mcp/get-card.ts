import { asc, eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/db"
import { AN_AUTOMATION } from "@/features/activity/who-did"
import { attachment, card, comment, subtask } from "@/db/schema"
import { requireCard } from "@/features/projects/access"
import { summarizeCard } from "./find-cards"

export const getCardSchema = z.object({ cardId: z.uuid() })

/** Everything on a card. Of attached files only their names. */
export async function getCard(userId: string, { cardId }: z.output<typeof getCardSchema>) {
  await requireCard(userId, cardId)
  const [summary, details] = await Promise.all([
    summarizeCard(userId, cardId),
    db.query.card.findFirst({
      where: eq(card.id, cardId),
      columns: { description: true, createdAt: true },
      with: {
        createdBy: { columns: { name: true } },
        subtasks: {
          columns: { id: true, title: true, isDone: true },
          orderBy: asc(subtask.createdAt),
        },
        attachments: { columns: { name: true }, orderBy: asc(attachment.createdAt) },
        comments: {
          columns: { body: true, authorName: true, isAutomatic: true, via: true, createdAt: true },
          with: { author: { columns: { name: true } } },
          orderBy: asc(comment.createdAt),
        },
      },
    }),
  ])
  return {
    ...summary,
    ...details,
    createdBy: details?.createdBy?.name ?? null,
    attachments: details?.attachments.map((file) => file.name),
    comments: details?.comments.map(({ isAutomatic, author, authorName, ...rest }) => ({
      author: isAutomatic ? AN_AUTOMATION : (author?.name ?? authorName),
      ...rest,
    })),
  }
}
