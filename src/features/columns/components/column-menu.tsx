"use client"

import { useState, type ComponentProps } from "react"
import { Archive, CircleCheck } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ManageMenu } from "@/components/shared/manage-menu"
import { MenuItem } from "@/components/shared/menu-parts"
import type { BoardColumnData } from "@/features/boards/queries"
import { archiveColumn } from "@/features/cards/actions"
import { useAction } from "@/hooks/use-action"
import { deleteColumn, updateColumn } from "../actions"
import { ColumnColorMenu } from "./column-color-menu"

type ColumnMenuProps = { column: BoardColumnData } & Pick<ComponentProps<typeof ManageMenu>, "area">

export function ColumnMenu({ column, area }: ColumnMenuProps) {
  const update = useAction(updateColumn)
  const remove = useAction(deleteColumn)
  const archive = useAction(archiveColumn)
  const [isArchiving, setIsArchiving] = useState(false)
  const columnId = column.id

  return (
    <>
      <ManageMenu
        kind="column"
        name={column.name}
        deleteWarning={deleteWarning(column.archivedCount)}
        isRenaming={update.isPending}
        onRename={(name, close) => update.run({ columnId, name }, { onSuccess: close })}
        onDelete={() => remove.run({ columnId })}
        area={area}
      >
        <ColumnColorMenu
          value={column.color}
          onChange={(color) => update.run({ columnId, color })}
        />
        <MenuItem onSelect={() => update.run({ columnId, isDone: !column.isDone })}>
          <CircleCheck /> {column.isDone ? "Unmark as done" : "Mark as done"}
        </MenuItem>
        <MenuItem disabled={column.cards.length === 0} onSelect={() => setIsArchiving(true)}>
          <Archive /> Archive all cards
        </MenuItem>
      </ManageMenu>
      <ConfirmDialog
        open={isArchiving}
        onOpenChange={setIsArchiving}
        title={`Archive all cards in "${column.name}"?`}
        description="This includes cards hidden by a search or filter. You can restore them one by one from the archive."
        confirmLabel="Archive"
        isHarmless
        onConfirm={() => archive.run({ columnId }, { onSuccess: sayArchived })}
      />
    </>
  )
}

const cards = (count: number) => (count === 1 ? "1 card" : `${count} cards`)

const sayArchived = (count: number) => toast.success(`${cards(count)} archived.`)

/** Archived cards belong to a column too, which is easy to forget. */
const deleteWarning = (archivedCount: number) =>
  archivedCount === 0
    ? "This permanently deletes every card in this column."
    : `This permanently deletes every card in this column, and ${cards(archivedCount)} from it in the archive.`
