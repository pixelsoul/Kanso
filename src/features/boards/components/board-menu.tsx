"use client"

import { useState } from "react"
import {
  AlignLeft,
  Archive,
  ChartColumn,
  Download,
  History,
  LayoutTemplate,
  Zap,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ManageMenu } from "@/components/shared/manage-menu"
import { DropdownMenuCheckboxItem, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { activityPath } from "@/features/activity/filter"
import { archivePath } from "@/features/archive/archive-path"
import { automationsPath } from "@/features/automations/automations-path"
import { statisticsPath } from "@/features/statistics/statistics-path"
import { SaveTemplateDialog } from "@/features/templates/components/save-template-dialog"
import type { OwnTemplateName } from "@/features/templates/queries"
import { ExportDialog } from "@/features/transfer/components/export-dialog"
import { useAction } from "@/hooks/use-action"
import { deleteBoard, updateBoard } from "../actions"
import type { BoardData } from "../queries"

type BoardMenuProps = {
  board: BoardData
  /** The user's own. */
  templates: OwnTemplateName[]
}

export function BoardMenu({ board, templates }: BoardMenuProps) {
  const router = useRouter()
  const update = useAction(updateBoard)
  const remove = useAction(deleteBoard)
  const [isSavingTemplate, setIsSavingTemplate] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const boardId = board.id

  return (
    <>
      <ManageMenu
        kind="board"
        name={board.name}
        deleteWarning="This permanently deletes its columns and cards, also archived ones. The project's labels stay."
        isRenaming={update.isPending}
        onRename={(name, close) => update.run({ boardId, name }, { onSuccess: close })}
        onDelete={() =>
          remove.run(
            { boardId },
            { onSuccess: () => router.replace(`/projects/${board.project.id}`) },
          )
        }
      >
        <DropdownMenuCheckboxItem
          checked={board.showDescriptions}
          onCheckedChange={(showDescriptions) => update.run({ boardId, showDescriptions })}
        >
          <AlignLeft /> Show descriptions
        </DropdownMenuCheckboxItem>
        <DropdownMenuItem asChild>
          <Link href={automationsPath(boardId)}>
            <Zap /> Automations
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={archivePath(boardId)}>
            <Archive /> Archive
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={statisticsPath(board.project.id, boardId)}>
            <ChartColumn /> Statistics
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={activityPath(board.project.id, { boardId })}>
            <History /> Activity
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setIsSavingTemplate(true)}>
          <LayoutTemplate /> Save as template
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setIsExporting(true)}>
          <Download /> Export
        </DropdownMenuItem>
      </ManageMenu>
      {isSavingTemplate && (
        <SaveTemplateDialog
          board={board}
          existing={templates}
          onClose={() => setIsSavingTemplate(false)}
        />
      )}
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
