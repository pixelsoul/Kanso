"use client"

import { toast } from "sonner"
import { SwitchField } from "@/components/shared/switch-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { sendTestEmail, setEmailEnabled } from "../actions"
import type { EmailSetup } from "../queries"
import { FailureNotice } from "./failure-notice"
import { RemoveEmailButton } from "./remove-email-button"

export function EmailStatus({ setup }: { setup: EmailSetup }) {
  const toggle = useAction(setEmailEnabled)
  const test = useAction(sendTestEmail)
  const { connection, fromAddress, isEnabled, failures } = setup
  const service = connection.provider === "smtp" ? connection.host : "Resend"

  return (
    <div className="grid gap-4">
      <SwitchField
        label="Send notifications by email"
        description={`Through ${service}, from ${fromAddress}.`}
        checked={isEnabled}
        isPending={toggle.isPending}
        onChange={(isEnabled) => toggle.run({ isEnabled })}
      />
      {failures.error !== null && <FailureNotice count={failures.count} error={failures.error} />}
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={test.isPending}
          onClick={() =>
            test.run(
              {},
              { onSuccess: ({ email }) => toast.success(`Test email sent to ${email}.`) },
            )
          }
        >
          {test.isPending ? "Sending…" : "Send a test email"}
        </Button>
        <RemoveEmailButton />
      </div>
    </div>
  )
}
