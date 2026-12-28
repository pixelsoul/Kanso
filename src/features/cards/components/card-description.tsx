"use client"

import { useState, type MouseEvent } from "react"
import { AlignLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Markdown } from "@/features/rich-text/components/markdown"
import { RichTextField } from "@/features/rich-text/components/rich-text-field"
import { StartWriting } from "@/features/rich-text/components/start-writing"
import { useAction } from "@/hooks/use-action"
import { updateCard } from "../actions"
import { CardSection } from "./card-section"

export function CardDescription({ cardId, description }: { cardId: string; description: string }) {
  const [isEditing, setIsEditing] = useState(false)
  const startEditing = () => setIsEditing(true)

  if (isEditing) {
    return (
      <CardSection icon={AlignLeft} title="Description">
        <DescriptionEditor
          cardId={cardId}
          description={description}
          onClose={() => setIsEditing(false)}
        />
      </CardSection>
    )
  }
  if (!description.trim()) {
    return (
      <CardSection icon={AlignLeft} title="Description">
        <StartWriting onClick={startEditing}>Add a description…</StartWriting>
      </CardSection>
    )
  }
  return (
    <CardSection
      icon={AlignLeft}
      title="Description"
      action={
        <Button variant="outline" size="xs" aria-label="Edit description" onClick={startEditing}>
          Edit
        </Button>
      }
    >
      {/* A shortcut for the mouse. The button above is for everyone. */}
      <div
        onClick={(event) => isPlainClick(event) && startEditing()}
        className="cursor-text rounded-lg border bg-muted/40 p-4 transition-colors hover:border-ring"
      >
        <Markdown text={description} />
      </div>
    </CardSection>
  )
}

/** Not when following a link, copying code or selecting text. */
const isPlainClick = ({ target }: MouseEvent) =>
  !(target as Element).closest("a, button, pre") && window.getSelection()?.isCollapsed !== false

type DescriptionEditorProps = { cardId: string; description: string; onClose: () => void }

function DescriptionEditor({ cardId, description, onClose }: DescriptionEditorProps) {
  const [draft, setDraft] = useState(description)
  const { run, isPending } = useAction(updateCard)

  function save() {
    if (!isPending) run({ cardId, description: draft }, { onSuccess: onClose })
  }

  return (
    <>
      <RichTextField
        label="Description"
        placeholder="Add a description…"
        defaultValue={description}
        onChange={setDraft}
        onSubmit={save}
      />
      <div className="flex gap-2">
        <Button disabled={isPending} onClick={save}>
          Save
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </>
  )
}
