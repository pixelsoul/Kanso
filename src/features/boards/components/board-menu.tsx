"use client"

import { useState } from "react"
import { AlignLeft, Download, History } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ManageMenu } from "@/components/shared/manage-menu"
import { DropdownMenuCheckboxItem, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { activityPath } from "@/features/activity/filter"
import { ExportDialog } from "@/features/transfer/components/export-dialog"
import { useAction } from "@/hooks/use-action"
import { deleteBoard, updateBoard } from "../actions"
import type { BoardData } from "../queries"

export function BoardMenu({ board }: { board: BoardData }) {
  const router = useRouter()
  const update = useAction(updateBoard)
  const remove = useAction(deleteBoard)
  const [isExporting, setIsExporting] = useState(false)
  const boardId = board.id

  return (
    <>
      <ManageMenu
        kind="board"
        name={board.name}
        deleteWarning="This permanently deletes its columns and cards. The project's labels stay."
        isRenaming={update.isPending}
        onRename={(name, close) => update.run({ boardId, name }, { onSuccess: close })}
        onDelete={() =>
          remove.run({ boardId }, { onSuccess: () => router.replace(`/projects/${board.project.id}`) })
        }
      >
        <DropdownMenuCheckboxItem
          checked={board.showDescriptions}
          onCheckedChange={(showDescriptions) => update.run({ boardId, showDescriptions })}
        >
          <AlignLeft /> Show descriptions
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem asChild>
          <Link href={activityPath(board.project.id, { boardId })}>
            <History /> Activity
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setIsExporting(true)}>
          <Download /> Export
        </DropdownMenuItem>
      </ManageMenu>
      <ExportDialog
        kind="board"
        id={boardId}
        name={board.name}
        open={isExporting}
        onOpenChange={setIsExporting}
      />
    </>
  )
}
