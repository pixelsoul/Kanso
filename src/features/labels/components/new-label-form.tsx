"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import type { LabelColor } from "../colors"
import { ColorPicker } from "./color-picker"
import { LabelBadge } from "./label-badge"

export type NewLabelFormProps = {
  /** Lets the name field, which sits outside this form, submit it with Enter. */
  id: string
  name: string
  isCreating: boolean
  onCreate: (fields: { name: string; color: LabelColor }, onSuccess?: () => void) => void
}

export function NewLabelForm({ id, name, isCreating, onCreate }: NewLabelFormProps) {
  const [color, setColor] = useState<LabelColor>("blue")
  return (
    <form
      id={id}
      className="grid gap-4 border-t pt-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!isCreating) onCreate({ name, color })
      }}
    >
      <ColorPicker value={color} onChange={setColor} />
      <Button type="submit" variant="secondary" disabled={isCreating}>
        Create <LabelBadge label={{ name, color }} />
      </Button>
    </form>
  )
}
