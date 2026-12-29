import { archivePath } from "@/features/archive/archive-path"
import { cardPath } from "@/features/cards/card-path"
import type { SearchResults } from "./queries"

export type SearchItem = {
  kind: "card" | "board" | "project"
  /** Where it goes, which also tells the items apart. */
  href: string
  title: string
  code?: string
  place?: string
  isArchived?: boolean
}

export type SearchGroup = { heading: string; items: SearchItem[] }

/** Results as they are listed: by kind, without empty groups. */
export function toGroups(results: SearchResults, isRecent: boolean): SearchGroup[] {
  const groups = [
    { heading: isRecent ? "Recent cards" : "Cards", items: results.cards.map(toCardItem) },
    { heading: isRecent ? "Recent boards" : "Boards", items: results.boards.map(toBoardItem) },
    { heading: "Projects", items: results.projects.map(toProjectItem) },
  ]
  return groups.filter(({ items }) => items.length > 0)
}

const toCardItem = (card: SearchResults["cards"][number]): SearchItem => ({
  kind: "card",
  href: card.isArchived
    ? archivePath(card.boardId, { cardId: card.id })
    : cardPath(card.boardId, card.id),
  title: card.title,
  code: card.code,
  place: [card.projectName, card.boardName, card.columnName].join(" / "),
  isArchived: card.isArchived,
})

const toBoardItem = (board: SearchResults["boards"][number]): SearchItem => ({
  kind: "board",
  href: `/boards/${board.id}`,
  title: board.name,
  place: board.projectName,
})

const toProjectItem = (project: SearchResults["projects"][number]): SearchItem => ({
  kind: "project",
  href: `/projects/${project.id}`,
  title: project.name,
})
