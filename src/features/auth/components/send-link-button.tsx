"use client"

import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { resendConfirmation } from "../actions"

export function SendLinkButton() {
  const { run, isPending } = useAction(resendConfirmation)
  return (
    <Button
      variant="outline"
      className="shrink-0"
      disabled={isPending}
      onClick={() => run({}, { onSuccess: ({ email }) => toast.success(`Link sent to ${email}.`) })}
    >
      Send a link
    </Button>
  )
}
