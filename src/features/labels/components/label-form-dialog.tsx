"use client"

import { useState } from "react"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/text-field"
import type { LabelColor } from "../colors"
import { ColorPicker } from "./color-picker"

export type LabelFields = { name: string; color: LabelColor }

type LabelFormDialogProps = {
  title: string
  submitLabel: string
  initial?: LabelFields
  isPending: boolean
  onSubmit: (fields: LabelFields) => void
  onClose: () => void
}

/** Render it only while it should be open, so each use starts from `initial`. */
export function LabelFormDialog({
  initial = { name: "", color: "blue" },
  onSubmit,
  onClose,
  ...dialogProps
}: LabelFormDialogProps) {
  const [fields, setFields] = useState<LabelFields>(initial)
  return (
    <FormDialog open onOpenChange={onClose} onSubmit={() => onSubmit(fields)} {...dialogProps}>
      <TextField
        label="Name"
        required
        autoFocus
        maxLength={40}
        value={fields.name}
        onValueChange={(name) => setFields({ ...fields, name })}
      />
      <ColorPicker value={fields.color} onChange={(color) => setFields({ ...fields, color })} />
    </FormDialog>
  )
}
