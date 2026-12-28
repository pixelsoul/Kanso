"use client"

import { useState } from "react"
import { FormDialog } from "@/components/shared/form-dialog"
import { RadioCard } from "@/components/shared/radio-card"
import { TextField } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { createAccessKey } from "../actions"
import { NewKeyDialog, type NewKey } from "./new-key-dialog"

export function ConnectAppButton() {
  const { run, isPending } = useAction(createAccessKey)
  const [isOpen, setIsOpen] = useState(false)
  const [newKey, setNewKey] = useState<NewKey | null>(null)

  function submit(data: FormData) {
    const input = { name: String(data.get("name")), canWrite: data.get("access") === "write" }
    run(input, {
      onSuccess: (created) => {
        setIsOpen(false)
        setNewKey(created)
      },
    })
  }

  return (
    <>
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        Connect app
      </Button>
      <FormDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Connect an AI app"
        description="This makes an access key for it. Use one for each app, so you can remove them separately."
        submitLabel="Create key"
        isPending={isPending}
        onSubmit={submit}
      >
        <TextField label="App" name="name" placeholder="Claude" maxLength={40} required />
        <fieldset className="grid gap-3">
          <legend className="mb-2 font-medium">What it can do</legend>
          <RadioCard name="access" value="write" title="Read and make changes" defaultChecked>
            Also add, change and move cards, and comment. The activity shows it was done through
            this app.
          </RadioCard>
          <RadioCard name="access" value="read" title="Only read">
            Look things up and answer questions about your boards.
          </RadioCard>
        </fieldset>
      </FormDialog>
      <NewKeyDialog newKey={newKey} onClose={() => setNewKey(null)} />
    </>
  )
}
