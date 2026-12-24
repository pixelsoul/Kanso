import Link from "next/link"
import { cardPath } from "../card-path"
import type { CardListItem } from "../queries"
import { DueDateBadge } from "./due-date-badge"
import { PriorityTag } from "./priority-tag"

/** One line for a card outside its board, saying where it belongs. */
export function CardLink({ card }: { card: CardListItem }) {
  return (
    <Link
      href={cardPath(card.boardId, card.id)}
      className="flex flex-col gap-x-4 gap-y-2 rounded-lg px-3 py-2.5 hover:bg-muted sm:flex-row sm:items-center"
    >
      <span className="grid min-w-0 flex-1 grid-cols-1 gap-0.5">
        <span className="truncate font-medium">{card.title}</span>
        <span className="truncate text-xs text-muted-foreground">
          {card.projectName} / {card.boardName}
        </span>
      </span>
      {(card.priority !== "none" || card.dueDate) && (
        <span className="flex shrink-0 items-center gap-4 text-xs text-muted-foreground">
          {card.priority !== "none" && <PriorityTag priority={card.priority} />}
          {card.dueDate && <DueDateBadge dueDate={card.dueDate} isDone={card.isDone} />}
        </span>
      )}
    </Link>
  )
}
