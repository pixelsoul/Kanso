import { z } from "zod"
import * as activity from "@/features/activity/queries"
import { requireProject } from "@/features/projects/access"

export const listActivitySchema = z.object({
  projectId: z.uuid(),
  boardId: z.uuid().optional(),
  cardId: z.uuid().optional(),
  actorId: z.string().max(100).optional().describe("Only what this member did"),
  before: z.number().int().positive().optional().describe("Only what came before this entry's id"),
})

export async function listActivity(
  userId: string,
  { projectId, ...filter }: z.output<typeof listActivitySchema>,
) {
  await requireProject(userId, projectId)
  const { entries, hasMore } = await activity.listActivity(projectId, filter)
  return {
    entries: entries.map(({ id, createdAt, actor, via, event, ...place }) => ({
      id,
      at: createdAt,
      who: actor?.name ?? "A deleted user",
      through: via,
      ...event,
      board: place.board?.name ?? place.boardName,
      cardId: place.cardId,
      cardNumber: place.cardNumber,
      card: place.card?.title ?? place.cardTitle,
    })),
    hasMore,
  }
}
