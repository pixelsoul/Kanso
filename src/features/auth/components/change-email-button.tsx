"use client"

import { useState } from "react"
import { toast } from "sonner"
import { FormDialog } from "@/components/shared/form-dialog"
import { TextField } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { changeEmail } from "../actions"

export function ChangeEmailButton() {
  const { run, isPending } = useAction(changeEmail)
  const [isOpen, setIsOpen] = useState(false)

  function submit(data: FormData) {
    const email = String(data.get("email"))
    run(
      { email, password: String(data.get("password")) },
      {
        onSuccess: () => {
          setIsOpen(false)
          toast.success(`Link sent to ${email}.`)
        },
      },
    )
  }

  return (
    <>
      <Button variant="outline" onClick={() => setIsOpen(true)}>
        Change
      </Button>
      <FormDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Change email address"
        description="We send a link to the new address. Once you open it, you sign in with that address."
        submitLabel="Send link"
        isPending={isPending}
        onSubmit={submit}
      >
        <TextField label="New address" name="email" type="email" autoComplete="off" required />
        <TextField
          label="Current password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </FormDialog>
    </>
  )
}
