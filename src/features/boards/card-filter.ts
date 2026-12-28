import type { Priority } from "@/features/cards/priorities"
import { includesText } from "@/features/rich-text/search-text"
import type { CardData } from "./queries"

export type CardFilter = { text: string; labelIds: string[]; priority: Priority | null }

export const EMPTY_FILTER: CardFilter = { text: "", labelIds: [], priority: null }

export const isFiltering = (filter: CardFilter) =>
  filter.text.trim() !== "" || filter.labelIds.length > 0 || filter.priority !== null

type FilterableCard = Pick<CardData, "title" | "description" | "number" | "priority" | "cardLabels">

/** A card must match the text and the priority, and have every chosen label. */
export function matchesFilter(card: FilterableCard, filter: CardFilter, projectKey: string) {
  const searchable = `${projectKey}-${card.number} ${card.title} ${card.description}`
  const cardLabelIds = card.cardLabels.map((cardLabel) => cardLabel.labelId)
  return (
    includesText(searchable, filter.text.trim()) &&
    (filter.priority === null || card.priority === filter.priority) &&
    filter.labelIds.every((labelId) => cardLabelIds.includes(labelId))
  )
}
