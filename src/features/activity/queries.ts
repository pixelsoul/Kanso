import { and, desc, eq, inArray, lt, sql } from "drizzle-orm"
import { db } from "@/db"
import { activity } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"
import { typesOfKind } from "./events"
import type { ActivityFilter } from "./filter"

const PAGE_SIZE = 50

/**
 * A project's activity, newest first. `board` and `card` are null once deleted; the entry itself
 * has the names they had. Call `requireProject` first: this does not check access.
 */
export async function listActivity(projectId: string, filter: ActivityFilter = {}) {
  const { boardId, cardId, actorId, kind, before } = filter
  const rows = await db.query.activity.findMany({
    where: and(
      eq(activity.projectId, projectId),
      boardId ? eq(activity.boardId, boardId) : undefined,
      cardId ? eq(activity.cardId, cardId) : undefined,
      actorId ? eq(activity.actorId, actorId) : undefined,
      kind ? inArray(sql`${activity.event}->>'type'`, typesOfKind(kind)) : undefined,
      before ? lt(activity.id, before) : undefined,
    ),
    orderBy: desc(activity.id),
    limit: PAGE_SIZE + 1,
    with: {
      actor: PERSON,
      board: { columns: { id: true, name: true } },
      card: { columns: { id: true, title: true } },
    },
  })
  return { entries: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE }
}

export type ActivityEntry = Awaited<ReturnType<typeof listActivity>>["entries"][number]
