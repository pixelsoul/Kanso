"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { createProject } from "../actions"
import { suggestProjectKey } from "../key"

export function CreateProjectButton() {
  const router = useRouter()
  const { run, isPending } = useAction(createProject)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  /** Null until the user types their own, so the suggestion keeps following the name. */
  const [customKey, setCustomKey] = useState<string | null>(null)
  const key = customKey ?? suggestProjectKey(name)

  function changeOpen(isOpen: boolean) {
    setOpen(isOpen)
    setName("")
    setCustomKey(null)
  }

  function submit() {
    run({ name, key }, {
      onSuccess: ({ id }) => {
        changeOpen(false)
        router.push(`/projects/${id}`)
      },
    })
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus /> New project
      </Button>
      <FormDialog
        open={open}
        onOpenChange={changeOpen}
        title="New project"
        submitLabel="Create project"
        isPending={isPending}
        onSubmit={submit}
      >
        <TextField label="Name" value={name} onValueChange={setName} required autoFocus />
        <TextField
          label={`Card prefix (cards will be ${key || "KEY"}-1, ${key || "KEY"}-2, …)`}
          value={key}
          onValueChange={(value) => setCustomKey(value.toUpperCase())}
          maxLength={6}
          required
        />
      </FormDialog>
    </>
  )
}
