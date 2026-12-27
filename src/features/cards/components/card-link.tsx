import Link from "next/link"
import { cardPath } from "../card-path"
import type { CardListItem } from "../queries"
import { DueDateBadge } from "./due-date-badge"
import { PriorityTag } from "./priority-tag"

/** A card outside its board, saying where it belongs. */
export function CardLink({ card, isNew }: { card: CardListItem; isNew: boolean }) {
  return (
    <Link
      href={cardPath(card.boardId, card.id)}
      className="grid grid-cols-1 gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted"
    >
      <span className="grid grid-cols-1 gap-1">
        <span className="flex items-start gap-3">
          <span className="line-clamp-2 min-w-0 flex-1 font-medium break-words">{card.title}</span>
          {isNew && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              New
            </span>
          )}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {card.projectName} / {card.boardName}
        </span>
      </span>
      {(card.priority !== "none" || card.dueDate) && (
        <span className="flex items-center gap-4 text-xs text-muted-foreground">
          {card.dueDate && <DueDateBadge dueDate={card.dueDate} isDone={card.isDone} />}
          {card.priority !== "none" && <PriorityTag priority={card.priority} />}
        </span>
      )}
    </Link>
  )
}
