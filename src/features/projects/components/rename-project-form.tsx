"use client"

import { useState } from "react"
import { toast } from "sonner"
import { TextField } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { renameProject } from "../actions"

export function RenameProjectForm({ projectId, name }: { projectId: string; name: string }) {
  const [draft, setDraft] = useState(name)
  const { run, isPending } = useAction(renameProject)
  const canSave = draft.trim() !== "" && draft.trim() !== name

  return (
    <form
      className="flex max-w-md items-end gap-2 *:first:flex-1"
      onSubmit={(event) => {
        event.preventDefault()
        run({ projectId, name: draft }, { onSuccess: () => toast.success("Project renamed.") })
      }}
    >
      <TextField label="Name" value={draft} onValueChange={setDraft} required />
      <Button type="submit" disabled={!canSave || isPending}>
        Save
      </Button>
    </form>
  )
}
