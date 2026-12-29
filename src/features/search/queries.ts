import { and, desc, eq, inArray, isNotNull, or, sql, type SQL } from "drizzle-orm"
import { db } from "@/db"
import { board, boardColumn, card, project } from "@/db/schema"
import { cardCode, contains, containsText } from "@/features/cards/card-text"
import { projectIdsOf } from "@/features/projects/access"

const MAX_WORDS = 10
const MAX_FOUND = { cards: 20, boards: 5, projects: 5 }
const MAX_RECENT = { cards: 6, boards: 4 }

const toWords = (text: string) =>
  [...new Set(text.split(/\s+/).filter(Boolean))].slice(0, MAX_WORDS)

/** Looks in everything the user is a member of. Every word has to be found, in any order. */
export async function searchEverything(userId: string, text: string) {
  const words = toWords(text)
  if (words.length === 0) return { cards: [], boards: [], projects: [] }

  const [cards, boards, projects] = await Promise.all([
    findCards(userId, words),
    findBoards(userId, words),
    db
      .select({ id: project.id, name: project.name })
      .from(project)
      .where(
        and(
          inArray(project.id, projectIdsOf(userId)),
          ...words.map((word) => contains(project.name, word)),
        ),
      )
      .orderBy(project.name)
      .limit(MAX_FOUND.projects),
  ])
  return { cards, boards, projects }
}

/** A card's own code comes first, then titles, then descriptions. Archived cards come last. */
function findCards(userId: string, words: string[]) {
  const isCode = sql`lower(${cardCode}) = lower(${words[0]})`
  const inTitle = and(...words.map((word) => contains(card.title, word)))
  return selectCards(userId, ...words.map((word) => containsText(word)))
    .orderBy(
      isNotNull(card.archivedAt),
      sql`case when ${isCode} then 0 when ${inTitle} then 1 else 2 end`,
      desc(card.updatedAt),
    )
    .limit(MAX_FOUND.cards)
}

/** The project's name can help to find a board, but does not bring up all its boards by itself. */
function findBoards(userId: string, words: string[]) {
  return selectBoards(
    userId,
    or(...words.map((word) => contains(board.name, word))),
    ...words.map((word) => or(contains(board.name, word), contains(project.name, word))),
  )
    .orderBy(board.name, project.name)
    .limit(MAX_FOUND.boards)
}

/** What the browser remembers was viewed last, without what is gone or no longer shared. */
export async function listRecent(userId: string, ids: { cards: string[]; boards: string[] }) {
  const [cards, boards] = await Promise.all([
    ids.cards.length > 0 ? selectCards(userId, inArray(card.id, ids.cards)) : [],
    ids.boards.length > 0 ? selectBoards(userId, inArray(board.id, ids.boards)) : [],
  ])
  return {
    cards: inOrder(cards, ids.cards).slice(0, MAX_RECENT.cards),
    boards: inOrder(boards, ids.boards).slice(0, MAX_RECENT.boards),
    projects: [],
  }
}

const inOrder = <T extends { id: string }>(rows: T[], ids: string[]) =>
  rows.toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))

const selectCards = (userId: string, ...conditions: (SQL | undefined)[]) =>
  db
    .select({
      id: card.id,
      code: cardCode,
      title: card.title,
      columnName: boardColumn.name,
      boardId: board.id,
      boardName: board.name,
      projectName: project.name,
      isArchived: sql<boolean>`${isNotNull(card.archivedAt)}`,
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(project, eq(project.id, card.projectId))
    .where(and(inArray(card.projectId, projectIdsOf(userId)), ...conditions))

const selectBoards = (userId: string, ...conditions: (SQL | undefined)[]) =>
  db
    .select({ id: board.id, name: board.name, projectName: project.name })
    .from(board)
    .innerJoin(project, eq(project.id, board.projectId))
    .where(and(inArray(board.projectId, projectIdsOf(userId)), ...conditions))

export type SearchResults = Awaited<ReturnType<typeof searchEverything>>
