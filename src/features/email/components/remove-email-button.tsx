"use client"

import { useState } from "react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { deleteEmailSettings } from "../actions"

export function RemoveEmailButton() {
  const { run, isPending } = useAction(deleteEmailSettings)
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <Button variant="ghost" disabled={isPending} onClick={() => setIsOpen(true)}>
        Remove
      </Button>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Remove email settings?"
        description="No more emails are sent until you set it up again. What people chose to be notified about is kept."
        confirmLabel="Remove"
        onConfirm={() => run({})}
      />
    </>
  )
}
