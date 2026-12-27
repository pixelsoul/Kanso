"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { NewBoardDialog } from "./new-board-dialog"

export function NewBoardTile({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex size-full min-h-40 items-center justify-center gap-2 rounded-2xl border border-dashed text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Plus className="size-4" /> New board
      </button>
      <NewBoardDialog projectId={projectId} open={open} onOpenChange={setOpen} />
    </>
  )
}
