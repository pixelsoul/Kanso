"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { updateCard } from "../actions"
import { CardSection } from "./card-section"

export function CardDescription({ cardId, description }: { cardId: string; description: string }) {
  /** Null while just reading. */
  const [draft, setDraft] = useState<string | null>(null)
  const { run, isPending } = useAction(updateCard)
  const stopEditing = () => setDraft(null)

  if (draft === null) {
    return (
      <CardSection title="Description">
        <button
          type="button"
          onClick={() => setDraft(description)}
          className="min-h-24 rounded-lg border border-transparent bg-muted/50 p-4 text-left break-words whitespace-pre-wrap hover:border-border"
        >
          {description || <span className="text-muted-foreground">Add a description…</span>}
        </button>
      </CardSection>
    )
  }

  return (
    <CardSection title="Description">
      <Textarea
        autoFocus
        aria-label="Description"
        rows={6}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="flex gap-2">
        <Button
          disabled={isPending}
          onClick={() => run({ cardId, description: draft }, { onSuccess: stopEditing })}
        >
          Save
        </Button>
        <Button variant="ghost" onClick={stopEditing}>
          Cancel
        </Button>
      </div>
    </CardSection>
  )
}
