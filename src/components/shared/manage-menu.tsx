"use client"

import { useState, type ReactElement, type ReactNode } from "react"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ConfirmDialog } from "./confirm-dialog"
import { MenuItem, MenuSeparator } from "./menu-parts"
import { NameDialog } from "./name-dialog"
import { RightClickMenu } from "./right-click-menu"

type ManageMenuProps = {
  /** What is being managed, in lower case, such as "board". */
  kind: string
  name: string
  deleteWarning: string
  isRenaming: boolean
  onRename: (name: string, close: () => void) => void
  onDelete: () => void
  /** Extra options, made of the parts in menu-parts. Shown between rename and delete. */
  children?: ReactNode
  /** What to show the "…" button in. Right-clicking it opens the same menu. */
  area?: (button: ReactNode) => ReactElement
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
  area,
}: ManageMenuProps) {
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null)
  const close = () => setDialog(null)

  const items = (
    <>
      <MenuItem onSelect={() => setDialog("rename")}>
        <Pencil /> Rename
      </MenuItem>
      {children}
      <MenuSeparator />
      <MenuItem variant="destructive" onSelect={() => setDialog("delete")}>
        <Trash2 /> Delete
      </MenuItem>
    </>
  )
  const button = (
    <DropdownMenu>
      <Hint text="Options">
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Manage ${kind} ${name}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align="end" className="w-auto min-w-44">
        {items}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <>
      {area ? <RightClickMenu items={items}>{area(button)}</RightClickMenu> : button}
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
