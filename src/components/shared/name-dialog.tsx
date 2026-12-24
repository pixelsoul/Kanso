"use client"

import { FormDialog } from "./form-dialog"
import { TextField } from "./text-field"

type NameDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  submitLabel: string
  initialName?: string
  isPending: boolean
  onSubmit: (name: string) => void
}

/** Asks for a name: used to create or rename boards, projects and columns. */
export function NameDialog({ initialName, onSubmit, ...dialogProps }: NameDialogProps) {
  return (
    <FormDialog {...dialogProps} onSubmit={(data) => onSubmit(String(data.get("name")))}>
      <TextField label="Name" name="name" defaultValue={initialName} required autoFocus />
    </FormDialog>
  )
}
