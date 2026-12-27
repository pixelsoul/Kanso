"use client"

import { useId, useState } from "react"
import { toast } from "sonner"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/text-field"
import { Checkbox } from "@/components/ui/checkbox"
import { useAction } from "@/hooks/use-action"
import { saveTemplate } from "../actions"
import type { OwnTemplateName } from "../queries"

type SaveTemplateDialogProps = {
  board: { id: string; name: string }
  /** The user's own templates, to replace one instead of adding another with the same name. */
  existing: OwnTemplateName[]
  onClose: () => void
}

export function SaveTemplateDialog({ board, existing, onClose }: SaveTemplateDialogProps) {
  const shareId = useId()
  const { run, isPending } = useAction(saveTemplate)
  const [name, setName] = useState(board.name)
  const [shareChoice, setShareChoice] = useState<boolean | null>(null)
  const sameName = existing.find((template) => isSame(template.name, name))
  const isShared = shareChoice ?? sameName?.isShared ?? false

  function submit() {
    run(
      { boardId: board.id, name, isShared, replace: sameName !== undefined },
      {
        onSuccess: () => {
          toast.success("Template saved. You can choose it when you add a board.")
          onClose()
        },
      },
    )
  }

  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Save as template"
      description="Keeps the columns and the labels in use, without cards. This board doesn't change."
      submitLabel={sameName ? "Replace template" : "Save template"}
      isPending={isPending}
      onSubmit={submit}
    >
      <div className="grid gap-2">
        <TextField label="Name" value={name} onValueChange={setName} required autoFocus />
        <p role="status" className="text-sm text-muted-foreground empty:hidden">
          {sameName && `You already have "${sameName.name}". Saving replaces it.`}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox
          id={shareId}
          checked={isShared}
          onCheckedChange={(checked) => setShareChoice(checked === true)}
        />
        <label htmlFor={shareId}>Share with everyone on this server</label>
      </div>
    </FormDialog>
  )
}

const isSame = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
