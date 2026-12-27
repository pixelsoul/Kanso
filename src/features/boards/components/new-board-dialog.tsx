"use client"

import { useRouter } from "next/navigation"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/text-field"
import { TemplatePicker } from "@/features/templates/components/template-picker"
import { useAction } from "@/hooks/use-action"
import { createBoard } from "../actions"

type NewBoardDialogProps = {
  projectId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewBoardDialog({ projectId, open, onOpenChange }: NewBoardDialogProps) {
  const router = useRouter()
  const { run, isPending } = useAction(createBoard)

  function submit(data: FormData) {
    const name = String(data.get("name"))
    const templateId = String(data.get("template"))
    run(
      { projectId, name, templateId },
      {
        onSuccess: ({ id }) => {
          onOpenChange(false)
          router.push(`/boards/${id}`)
        },
      },
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="New board"
      submitLabel="Create board"
      isPending={isPending}
      onSubmit={submit}
      className="sm:max-w-xl"
    >
      <TextField label="Name" name="name" required autoFocus />
      {/* Scrolls by itself, so the name and the button stay in view. The margin leaves room for
          the outline of a focused choice. */}
      <div className="-m-1 max-h-[max(12rem,calc(100dvh-20rem))] overflow-y-auto p-1">
        <TemplatePicker />
      </div>
    </FormDialog>
  )
}
