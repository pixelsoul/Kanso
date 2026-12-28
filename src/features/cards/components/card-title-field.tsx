"use client"

import { useState, type KeyboardEvent } from "react"
import { flushSync } from "react-dom"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { updateCard } from "../actions"

/**
 * Grows with a long title. Saves on Enter or when leaving the field, and Escape undoes. An empty
 * title goes back to the old one.
 */
export function CardTitleField({ cardId, title }: { cardId: string; title: string }) {
  const [draft, setDraft] = useState(title)
  const { run } = useAction(updateCard)
  const reset = () => setDraft(title)

  function save() {
    const newTitle = draft.trim()
    if (!newTitle) reset()
    else if (newTitle !== title) run({ cardId, title: newTitle }, { onError: reset })
  }

  function leaveOnKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    // While composing, as in Japanese, these keys are about the text instead.
    if (event.nativeEvent.isComposing || !["Enter", "Escape"].includes(event.key)) return
    event.preventDefault()
    // At once, as leaving the field saves what is in it.
    if (event.key === "Escape") flushSync(reset)
    event.currentTarget.blur()
  }

  return (
    <Textarea
      aria-label="Title"
      rows={1}
      maxLength={200}
      value={draft}
      onChange={(event) => setDraft(event.target.value.replace(/\s*\n\s*/g, " "))}
      onBlur={save}
      onKeyDown={leaveOnKey}
      className="-mx-2 min-h-0 w-[calc(100%+1rem)] resize-none border-transparent bg-transparent px-2 py-1.5 text-2xl leading-snug font-semibold hover:bg-muted md:text-2xl dark:bg-transparent dark:hover:bg-muted"
    />
  )
}
