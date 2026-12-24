"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useBoard } from "@/features/boards/components/board-context"
import { useAction } from "@/hooks/use-action"
import { moveCard } from "../actions"

/** Moves the card to the end of the chosen column: the way to move cards without dragging. */
export function ColumnSelect({ cardId, columnId }: { cardId: string; columnId: string }) {
  const { columns } = useBoard()
  const { run, isPending } = useAction(moveCard)

  return (
    <Select
      value={columnId}
      disabled={isPending}
      onValueChange={(newColumnId) => run({ cardId, columnId: newColumnId, beforeCardId: null })}
    >
      <SelectTrigger aria-label="Column" className="min-w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {columns.map((column) => (
          <SelectItem key={column.id} value={column.id}>
            {column.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
