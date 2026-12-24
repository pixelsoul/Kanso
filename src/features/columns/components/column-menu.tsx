"use client"

import { CircleCheck } from "lucide-react"
import { ManageMenu } from "@/components/shared/manage-menu"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { BoardColumnData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { deleteColumn, updateColumn } from "../actions"
import { ColumnColorMenu } from "./column-color-menu"

export function ColumnMenu({ column }: { column: BoardColumnData }) {
  const update = useAction(updateColumn)
  const remove = useAction(deleteColumn)
  const columnId = column.id

  return (
    <ManageMenu
      kind="column"
      name={column.name}
      deleteWarning="This permanently deletes every card in this column."
      isRenaming={update.isPending}
      onRename={(name, close) => update.run({ columnId, name }, { onSuccess: close })}
      onDelete={() => remove.run({ columnId })}
    >
      <ColumnColorMenu
        value={column.color}
        onChange={(color) => update.run({ columnId, color })}
      />
      <DropdownMenuItem onSelect={() => update.run({ columnId, isDone: !column.isDone })}>
        <CircleCheck /> {column.isDone ? "Unmark as done" : "Mark as done"}
      </DropdownMenuItem>
    </ManageMenu>
  )
}
