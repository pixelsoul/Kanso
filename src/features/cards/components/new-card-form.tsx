"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { X } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useBoard } from "@/features/boards/components/board-context"
import { useAction } from "@/hooks/use-action"
import { createCard } from "../actions"
import { NewCardDescription } from "./new-card-description"
import { EMPTY_DETAILS, NewCardDetails } from "./new-card-details"

type NewCardFormProps = {
  columnId: string
  /** Where in the column the card goes. */
  place: "top" | "bottom"
  onClose: () => void
}

/** Stays open after creating a card, to enter several in a row. */
export function NewCardForm({ columnId, place, onClose }: NewCardFormProps) {
  const formId = useId()
  const titleField = useRef<HTMLTextAreaElement>(null)
  const [title, setTitle] = useState("")
  const { defaultAssigneeId } = useBoard()
  const initialDetails = { ...EMPTY_DETAILS, assigneeId: defaultAssigneeId }
  const [details, setDetails] = useState(initialDetails)
  /** Gives the next card an empty description. */
  const [createdCount, setCreatedCount] = useState(0)
  const { run, isPending } = useAction(createCard)

  function submit() {
    if (!title.trim() || isPending) return
    run(
      { columnId, place, title, ...details },
      {
        onSuccess: () => {
          setTitle("")
          setDetails(initialDetails)
          setCreatedCount((count) => count + 1)
          titleField.current?.focus()
        },
      },
    )
  }

  // Keys pressed in the pickers also arrive here, although they are drawn outside this element.
  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    const isInside = event.currentTarget.contains(event.target as Node)
    // A description can be a lot of work to lose to one key. The cancel button still closes.
    if (event.key === "Escape" && isInside && !details.description.trim()) onClose()
  }

  function submitOnEnter(event: KeyboardEvent) {
    // While composing, as in Japanese, Enter confirms the text instead.
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  return (
    <section
      aria-label="New card"
      className="grid shrink-0 gap-3 rounded-xl border bg-card p-4"
      onKeyDown={closeOnEscape}
    >
      {/* The description and the pickers contain forms of their own, so they can't be inside this one. */}
      <form
        id={formId}
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <Textarea
          ref={titleField}
          autoFocus
          aria-label="Card title"
          placeholder="Card title"
          maxLength={200}
          readOnly={isPending}
          value={title}
          onChange={(event) => setTitle(event.target.value.replace(/\s*\n\s*/g, " "))}
          onKeyDown={submitOnEnter}
          className="min-h-11 resize-none"
        />
      </form>
      <NewCardDescription
        key={createdCount}
        isDisabled={isPending}
        onChange={(description) => setDetails((current) => ({ ...current, description }))}
        onSubmit={submit}
      />
      <NewCardDetails value={details} onChange={setDetails} />
      <div className="flex gap-2">
        <Button
          type="submit"
          form={formId}
          className="flex-1"
          disabled={!title.trim() || isPending}
        >
          Create card
        </Button>
        <Hint text="Cancel">
          <Button variant="ghost" size="icon" aria-label="Cancel new card" onClick={onClose}>
            <X />
          </Button>
        </Hint>
      </div>
    </section>
  )
}
