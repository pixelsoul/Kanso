"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { useAction } from "@/hooks/use-action"
import { updateCard } from "../actions"

/** Saves on Enter or when leaving the field. An empty title goes back to the old one. */
export function CardTitleField({ cardId, title }: { cardId: string; title: string }) {
  const [draft, setDraft] = useState(title)
  const { run } = useAction(updateCard)
  const reset = () => setDraft(title)

  function save() {
    const newTitle = draft.trim()
    if (!newTitle) reset()
    else if (newTitle !== title) run({ cardId, title: newTitle }, { onError: reset })
  }

  return (
    <Input
      aria-label="Title"
      maxLength={200}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={save}
      onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
      className="-mx-2 h-12 w-[calc(100%+0.5rem)] border-transparent bg-transparent px-2 text-xl font-semibold hover:bg-muted md:text-xl dark:bg-transparent"
    />
  )
}
