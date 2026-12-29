"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useBoard, type ColumnSummary } from "@/features/boards/components/board-context"
import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { useAction } from "@/hooks/use-action"
import { cn } from "@/lib/utils"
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
      <SelectTrigger aria-label="Column" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {columns.map((column) => (
          <SelectItem key={column.id} value={column.id}>
            <ColumnName column={column} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** With its color, as at the top of the column. */
export function ColumnName({ column }: { column: ColumnSummary }) {
  return (
    <>
      <span
        aria-hidden
        className={cn("h-4 w-1 shrink-0 rounded-full", LABEL_COLOR_CLASSES[column.color].swatch)}
      />
      {column.name}
    </>
  )
}
