"use client"

import { useState, type ReactNode } from "react"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ConfirmDialog } from "./confirm-dialog"
import { NameDialog } from "./name-dialog"

type ManageMenuProps = {
  /** What is being managed, in lower case, such as "board". */
  kind: string
  name: string
  deleteWarning: string
  isRenaming: boolean
  onRename: (name: string, close: () => void) => void
  onDelete: () => void
  /** Extra menu items, shown between rename and delete. */
  children?: ReactNode
}

/** The "…" menu with rename and delete, including their dialogs. */
export function ManageMenu({
  kind,
  name,
  deleteWarning,
  isRenaming,
  onRename,
  onDelete,
  children,
}: ManageMenuProps) {
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null)
  const close = () => setDialog(null)

  return (
    <>
      <DropdownMenu>
        <Hint text="Options">
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={`Manage ${kind} ${name}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
        </Hint>
        <DropdownMenuContent align="end" className="w-auto min-w-44">
          <DropdownMenuItem onSelect={() => setDialog("rename")}>
            <Pencil /> Rename
          </DropdownMenuItem>
          {children}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDialog("delete")}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <NameDialog
        open={dialog === "rename"}
        onOpenChange={close}
        title={`Rename ${kind}`}
        submitLabel="Save"
        initialName={name}
        isPending={isRenaming}
        onSubmit={(newName) => onRename(newName, close)}
      />
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={close}
        title={`Delete "${name}"?`}
        description={deleteWarning}
        onConfirm={onDelete}
      />
    </>
  )
}
