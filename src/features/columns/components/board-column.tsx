"use client"

import { useRef, useState } from "react"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, Plus } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import type { BoardColumnData } from "@/features/boards/queries"
import { NewCard } from "@/features/cards/components/new-card"
import { NewCardForm } from "@/features/cards/components/new-card-form"
import { SortableCard } from "@/features/cards/components/sortable-card"
import { cn } from "@/lib/utils"
import { ColumnFrame, ColumnHeader } from "./column-frame"
import { ColumnMenu } from "./column-menu"

type BoardColumnProps = { column: BoardColumnData; onOpenCard: (cardId: string) => void }

export function BoardColumn({ column, onOpenCard }: BoardColumnProps) {
  const list = useRef<HTMLUListElement>(null)
  const [isAddingOnTop, setIsAddingOnTop] = useState(false)
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id, data: { type: "column" } })

  function addOnTop() {
    setIsAddingOnTop(true)
    // So the new card is in view.
    list.current?.scrollTo({ top: 0 })
  }

  return (
    <section
      ref={setNodeRef}
      aria-label={column.name}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("flex max-h-full shrink-0", isDragging && "opacity-40")}
    >
      <ColumnFrame
        header={
          <ColumnMenu
            column={column}
            area={(menuButton) => (
              <ColumnHeader
                column={column}
                dragHandle={
                  <Hint text="Drag to move">
                    <Button
                      ref={setActivatorNodeRef}
                      variant="ghost"
                      size="icon-xs"
                      className="-ml-1 cursor-grab text-muted-foreground"
                      {...attributes}
                      {...listeners}
                      aria-label={`Move column ${column.name}`}
                    >
                      <GripVertical />
                    </Button>
                  </Hint>
                }
                actions={
                  <>
                    <Hint text="Add card">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Add card to the top of ${column.name}`}
                        disabled={isAddingOnTop}
                        onClick={addOnTop}
                      >
                        <Plus />
                      </Button>
                    </Hint>
                    {menuButton}
                  </>
                }
              />
            )}
          />
        }
      >
        {isAddingOnTop && (
          <NewCardForm columnId={column.id} place="top" onClose={() => setIsAddingOnTop(false)} />
        )}
        <SortableContext items={column.cards} strategy={verticalListSortingStrategy}>
          <ul ref={list} className="flex min-h-2 flex-col gap-4 overflow-y-auto p-0.5">
            {column.cards.map((card) => (
              <SortableCard key={card.id} card={card} column={column} onOpen={onOpenCard} />
            ))}
          </ul>
        </SortableContext>
        <NewCard columnId={column.id} />
      </ColumnFrame>
    </section>
  )
}
