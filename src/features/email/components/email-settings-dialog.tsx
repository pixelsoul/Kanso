"use client"

import { useState } from "react"
import type { z } from "zod"
import { FormDialog } from "@/components/shared/form-dialog"
import { RadioCard } from "@/components/shared/radio-card"
import { TextField } from "@/components/shared/text-field"
import { useAction } from "@/hooks/use-action"
import { APP_NAME } from "@/lib/app"
import { saveEmailSettings } from "../actions"
import type { Provider } from "../connection"
import type { EmailSetup } from "../queries"
import type { saveEmailSettingsSchema } from "../schemas"
import { ResendFields } from "./resend-fields"
import { SmtpFields } from "./smtp-fields"

type EmailSettingsDialogProps = {
  setup: EmailSetup | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EmailSettingsDialog({ setup, open, onOpenChange }: EmailSettingsDialogProps) {
  const { run, isPending } = useAction(saveEmailSettings)
  const saved = setup?.connection
  const [provider, setProvider] = useState<Provider>(saved?.provider ?? "smtp")
  const hasSecret = Boolean(setup?.hasSecret) && saved?.provider === provider

  return (
    <FormDialog
      open={open}
      onOpenChange={(open) => {
        // Closing without saving forgets what was chosen.
        setProvider(saved?.provider ?? "smtp")
        onOpenChange(open)
      }}
      title={setup ? "Change email settings" : "Set up email"}
      submitLabel="Save"
      isPending={isPending}
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      onSubmit={(data) =>
        // The server checks what was filled in.
        run(Object.fromEntries(data) as z.input<typeof saveEmailSettingsSchema>, {
          onSuccess: () => onOpenChange(false),
        })
      }
    >
      <fieldset
        className="grid gap-3 sm:grid-cols-2"
        onChange={({ target }) => {
          if (target instanceof HTMLInputElement) setProvider(target.value as Provider)
        }}
      >
        <legend className="sr-only">How to send email</legend>
        <RadioCard name="provider" value="smtp" title="SMTP" defaultChecked={provider === "smtp"}>
          Your own mail server, or almost any email service.
        </RadioCard>
        <RadioCard
          name="provider"
          value="resend"
          title="Resend"
          defaultChecked={provider === "resend"}
        >
          Only needs an API key from resend.com.
        </RadioCard>
      </fieldset>
      {provider === "smtp" ? (
        <SmtpFields saved={saved?.provider === "smtp" ? saved : undefined} hasSecret={hasSecret} />
      ) : (
        <ResendFields hasSecret={hasSecret} />
      )}
      <TextField
        label="Sender name"
        name="fromName"
        defaultValue={setup?.fromName ?? APP_NAME}
        autoComplete="off"
        required
      />
      <TextField
        label="Sender address"
        name="fromAddress"
        type="email"
        defaultValue={setup?.fromAddress}
        placeholder="kanso@example.com"
        autoComplete="off"
        required
      />
    </FormDialog>
  )
}
