"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import type { ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { cn } from "@/lib/utils"
import { CardTile } from "./card-tile"

type SortableCardProps = {
  card: CardData
  column: ColumnSummary
  onOpen: (cardId: string) => void
}

export function SortableCard({ card, column, onOpen }: SortableCardProps) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: "card", columnId: column.id },
  })

  return (
    <li>
      <div
        ref={setNodeRef}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        className={cn(
          "cursor-pointer touch-manipulation rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          isDragging && "opacity-40",
        )}
        {...attributes}
        {...listeners}
        onClick={() => onOpen(card.id)}
        onKeyDown={(event) => {
          listeners?.onKeyDown(event)
          if (event.key === "Enter" && !isDragging) onOpen(card.id)
        }}
      >
        <CardTile card={card} isDone={column.isDone} />
      </div>
    </li>
  )
}
