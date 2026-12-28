"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RichTextField } from "@/features/rich-text/components/rich-text-field"
import { StartWriting } from "@/features/rich-text/components/start-writing"
import { useAction } from "@/hooks/use-action"
import { createComment } from "../actions"

/** A single line until someone wants to write. */
export function CommentForm({ cardId }: { cardId: string }) {
  const [isWriting, setIsWriting] = useState(false)
  if (!isWriting) {
    return <StartWriting onClick={() => setIsWriting(true)}>Write a comment…</StartWriting>
  }
  return <CommentEditor cardId={cardId} onClose={() => setIsWriting(false)} />
}

function CommentEditor({ cardId, onClose }: { cardId: string; onClose: () => void }) {
  const [body, setBody] = useState("")
  const { run, isPending } = useAction(createComment)
  const canSend = !isPending && body.trim() !== ""

  function send() {
    if (canSend) run({ cardId, body }, { onSuccess: onClose })
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <RichTextField
        label="New comment"
        placeholder="Write a comment…"
        onChange={setBody}
        onSubmit={send}
      />
      <div className="flex gap-2">
        <Button disabled={!canSend} onClick={send}>
          Comment
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
