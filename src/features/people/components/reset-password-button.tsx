"use client"

import { useState } from "react"
import { format } from "date-fns"
import { CopyField } from "@/components/shared/copy-field"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAction } from "@/hooks/use-action"
import { createResetLink } from "../actions"

/** Shows the link only once: closing the dialog and trying again makes a new one. */
export function ResetPasswordButton({ personId, name }: { personId: string; name: string }) {
  const { run, isPending } = useAction(createResetLink)
  const [link, setLink] = useState<{ url: string; expiresAt: Date } | null>(null)

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-label={`Reset password of ${name}`}
        disabled={isPending}
        onClick={() => run({ personId }, { onSuccess: setLink })}
      >
        Reset password
      </Button>
      <Dialog open={link !== null} onOpenChange={() => setLink(null)}>
        {link && (
          <DialogContent>
            <DialogHeader className="pr-6">
              <DialogTitle>Reset link for {name}</DialogTitle>
              <DialogDescription>
                Send this to them privately: whoever opens it can choose a new password for this
                account. It works once, until {format(link.expiresAt, "MMMM d, p")}. Until then their
                current password keeps working.
              </DialogDescription>
            </DialogHeader>
            <CopyField label="Reset link" value={link.url} />
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
