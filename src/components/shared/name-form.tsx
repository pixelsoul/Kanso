"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { TextField } from "./text-field"

type NameFormProps = {
  name: string
  autoComplete?: string
  isPending: boolean
  onSave: (name: string) => void
}

/** Renames something on a settings page. */
export function NameForm({ name, autoComplete = "off", isPending, onSave }: NameFormProps) {
  const [draft, setDraft] = useState(name)
  const canSave = draft.trim() !== "" && draft.trim() !== name

  return (
    <form
      className="flex max-w-md items-end gap-2 *:first:flex-1"
      onSubmit={(event) => {
        event.preventDefault()
        onSave(draft)
      }}
    >
      <TextField
        label="Name"
        autoComplete={autoComplete}
        value={draft}
        onValueChange={setDraft}
        required
      />
      <Button type="submit" disabled={!canSave || isPending}>
        Save
      </Button>
    </form>
  )
}
