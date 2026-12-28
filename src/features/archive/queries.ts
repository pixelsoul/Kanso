import { and, desc, eq, isNotNull } from "drizzle-orm"
import { db } from "@/db"
import { boardColumn, card, project } from "@/db/schema"
import { cardCode, containsText } from "@/features/cards/card-text"

const PAGE_SIZE = 50

/** A board's archived cards, latest first. Call `requireBoard` first: this does not check access. */
export async function listArchivedCards(
  boardId: string,
  { text, page }: { text?: string; page: number },
) {
  const rows = await db
    .select({
      id: card.id,
      code: cardCode,
      title: card.title,
      archivedAt: card.archivedAt,
      column: boardColumn.name,
      isDone: boardColumn.isDone,
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(project, eq(project.id, card.projectId))
    .where(
      and(
        eq(boardColumn.boardId, boardId),
        isNotNull(card.archivedAt),
        text ? containsText(text) : undefined,
      ),
    )
    .orderBy(desc(card.archivedAt), desc(card.number))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE)
  return { cards: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE }
}

export type ArchivedCardItem = Awaited<ReturnType<typeof listArchivedCards>>["cards"][number]
