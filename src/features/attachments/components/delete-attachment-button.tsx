"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import type { AttachmentData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { deleteAttachment } from "../actions"

export function DeleteAttachmentButton({ attachment }: { attachment: AttachmentData }) {
  const [isConfirming, setIsConfirming] = useState(false)
  const { run, isPending } = useAction(deleteAttachment)
  return (
    <>
      <Hint text="Delete">
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Delete ${attachment.name}`}
          disabled={isPending}
          onClick={() => setIsConfirming(true)}
        >
          <X />
        </Button>
      </Hint>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Delete this file?"
        description={`"${attachment.name}" will be deleted for everyone. This can't be undone.`}
        onConfirm={() => run({ attachmentId: attachment.id })}
      />
    </>
  )
}
