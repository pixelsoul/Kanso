import { and, asc, eq, exists, gte, inArray, isNotNull, isNull, lte, sql } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/db"
import { board, boardColumn, card, cardLabel, label, project, user } from "@/db/schema"
import { cardPath } from "@/features/cards/card-path"
import { cardCode, containsText } from "@/features/cards/card-text"
import { PRIORITIES } from "@/features/cards/priorities"
import { projectIdsOf } from "@/features/projects/access"
import { env } from "@/lib/env"

const PAGE_SIZE = 50

export const findCardsSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .optional()
    .describe("Part of the title or description, or a whole code such as KAN-12"),
  projectId: z.uuid().optional(),
  boardId: z.uuid().optional(),
  columnId: z.uuid().optional(),
  labelId: z.uuid().optional(),
  assigneeId: z
    .string()
    .max(100)
    .nullable()
    .optional()
    .describe("A member's id, or null for cards that are assigned to nobody"),
  priority: z.enum(PRIORITIES).optional(),
  dueFrom: z.iso.date().optional().describe("Due on this day or later"),
  dueTo: z.iso.date().optional().describe("Due on this day or earlier"),
  isDone: z.boolean().optional().describe("Whether the work is finished. Both if left out"),
  isArchived: z
    .boolean()
    .default(false)
    .describe("Set it to true to look in the archive instead of on the boards"),
  skip: z.number().int().min(0).default(0).describe("How many cards to skip, for the next page"),
})

type Filter = Omit<z.output<typeof findCardsSchema>, "skip">

/** Cards in the order they have on their boards, without their longer texts. */
export async function findCards(
  userId: string,
  { skip, ...filter }: z.output<typeof findCardsSchema>,
) {
  const rows = await selectCards(userId, matching(filter))
    .limit(PAGE_SIZE + 1)
    .offset(skip)
  return { cards: rows.slice(0, PAGE_SIZE).map(withUrl), hasMore: rows.length > PAGE_SIZE }
}

/** One card as in the list, to show what became of it after a change. */
export async function summarizeCard(userId: string, cardId: string) {
  const [found] = await selectCards(userId, eq(card.id, cardId))
  return withUrl(found)
}

const labelsOfCard = sql<string[]>`array(${db
  .select({ name: label.name })
  .from(cardLabel)
  .innerJoin(label, eq(label.id, cardLabel.labelId))
  .where(eq(cardLabel.cardId, card.id))
  .orderBy(asc(label.name))})`

const selectCards = (userId: string, where: ReturnType<typeof and>) =>
  db
    .select({
      id: card.id,
      code: cardCode,
      title: card.title,
      project: project.name,
      board: board.name,
      boardId: board.id,
      column: boardColumn.name,
      columnId: boardColumn.id,
      assignee: user.name,
      priority: card.priority,
      dueDate: card.dueDate,
      labels: labelsOfCard,
      doneAt: card.doneAt,
      archivedAt: card.archivedAt,
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(project, eq(project.id, card.projectId))
    .leftJoin(user, eq(user.id, card.assigneeId))
    .where(and(inArray(card.projectId, projectIdsOf(userId)), where))
    .orderBy(asc(project.name), asc(board.createdAt), asc(boardColumn.position), asc(card.position))

function matching({ text, projectId, boardId, columnId, labelId, ...rest }: Filter) {
  const { assigneeId, priority, dueFrom, dueTo, isDone, isArchived } = rest
  return and(
    (isArchived ? isNotNull : isNull)(card.archivedAt),
    text ? containsText(text) : undefined,
    projectId ? eq(card.projectId, projectId) : undefined,
    boardId ? eq(board.id, boardId) : undefined,
    columnId ? eq(card.columnId, columnId) : undefined,
    labelId ? hasLabel(labelId) : undefined,
    assigneeId === null ? isNull(card.assigneeId) : undefined,
    assigneeId ? eq(card.assigneeId, assigneeId) : undefined,
    priority ? eq(card.priority, priority) : undefined,
    dueFrom ? gte(card.dueDate, dueFrom) : undefined,
    dueTo ? lte(card.dueDate, dueTo) : undefined,
    isDone === undefined ? undefined : (isDone ? isNotNull : isNull)(card.doneAt),
  )
}

const hasLabel = (labelId: string) =>
  exists(
    db
      .select({ id: cardLabel.labelId })
      .from(cardLabel)
      .where(and(eq(cardLabel.cardId, card.id), eq(cardLabel.labelId, labelId))),
  )

const withUrl = <Found extends { id: string; boardId: string }>(found: Found) => ({
  ...found,
  url: new URL(cardPath(found.boardId, found.id), env.APP_URL).href,
})
