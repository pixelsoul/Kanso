import { z } from "zod"
import * as activity from "@/features/activity/queries"
import { whoDid } from "@/features/activity/who-did"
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
    entries: entries.map(({ id, createdAt, actor, isAutomatic, via, event, ...place }) => ({
      id,
      at: createdAt,
      who: whoDid({ actor, isAutomatic }),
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
