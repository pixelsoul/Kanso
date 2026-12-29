"use client"

import { DndContext, DragOverlay, type DndContextProps } from "@dnd-kit/core"
import { horizontalListSortingStrategy, SortableContext } from "@dnd-kit/sortable"
import { QuickAdd } from "@/components/shared/quick-add"
import { CardTile } from "@/features/cards/components/card-tile"
import { createColumn } from "@/features/columns/actions"
import { BoardColumn } from "@/features/columns/components/board-column"
import { ColumnFrame, ColumnHeader } from "@/features/columns/components/column-frame"
import { useAction } from "@/hooks/use-action"
import { boardCollision } from "../collision"
import type { BoardColumnData } from "../queries"

type BoardCanvasProps = {
  boardId: string
  columns: BoardColumnData[]
  dragging: { id: string } | null
  dndHandlers: DndContextProps
  onOpenCard: (cardId: string) => void
}

export function BoardCanvas({
  boardId,
  columns,
  dragging,
  dndHandlers,
  onOpenCard,
}: BoardCanvasProps) {
  const { run } = useAction(createColumn)

  return (
    <DndContext id={boardId} collisionDetection={boardCollision} {...dndHandlers}>
      <div className="flex min-h-0 flex-1 items-start gap-6 overflow-x-auto px-page py-7">
        <SortableContext items={columns} strategy={horizontalListSortingStrategy}>
          {columns.map((column) => (
            <BoardColumn key={column.id} column={column} onOpenCard={onOpenCard} />
          ))}
        </SortableContext>
        <div className="w-lane shrink-0">
          <QuickAdd
            label="Add column"
            placeholder="Column name"
            onAdd={(name) => run({ boardId, name })}
          />
        </div>
      </div>
      <DragOverlay>{dragging && <DragPreview id={dragging.id} columns={columns} />}</DragOverlay>
    </DndContext>
  )
}

function DragPreview({ id, columns }: { id: string; columns: BoardColumnData[] }) {
  const column = columns.find((candidate) => candidate.id === id)
  if (column) return <ColumnFrame header={<ColumnHeader column={column} />} />

  const parent = columns.find((candidate) => candidate.cards.some((card) => card.id === id))
  const card = parent?.cards.find((candidate) => candidate.id === id)
  if (!parent || !card) return null
  return <CardTile card={card} isDone={parent.isDone} className="rotate-2 shadow-lg" />
}
