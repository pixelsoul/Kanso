"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { NameDialog } from "@/components/shared/name-dialog"
import { useAction } from "@/hooks/use-action"
import { createBoard } from "../actions"

export function NewBoardTile({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const { run, isPending } = useAction(createBoard)

  function submit(name: string) {
    run({ projectId, name }, {
      onSuccess: ({ id }) => {
        setOpen(false)
        router.push(`/boards/${id}`)
      },
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex size-full min-h-40 items-center justify-center gap-2 rounded-2xl border border-dashed text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Plus className="size-4" /> New board
      </button>
      <NameDialog
        open={open}
        onOpenChange={setOpen}
        title="New board"
        submitLabel="Create board"
        isPending={isPending}
        onSubmit={submit}
      />
    </>
  )
}
