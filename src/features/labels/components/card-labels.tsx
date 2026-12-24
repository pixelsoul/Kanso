"use client"

import type { LabelData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { createLabelOnCard, setCardLabel } from "../actions"
import { AttachedLabels } from "./attached-labels"
import { LabelOption } from "./label-option"
import { LabelPicker } from "./label-picker"

type CardLabelsProps = { cardId: string; labelIds: string[] }

/** The labels of an existing card. Every change is saved right away. */
export function CardLabels({ cardId, labelIds }: CardLabelsProps) {
  const create = useAction(createLabelOnCard)
  return (
    <AttachedLabels labelIds={labelIds}>
      <LabelPicker
        isCreating={create.isPending}
        onCreate={(fields, onSuccess) => create.run({ cardId, ...fields }, { onSuccess })}
        renderOption={(label) => (
          <SavedLabelOption cardId={cardId} label={label} isAttached={labelIds.includes(label.id)} />
        )}
      />
    </AttachedLabels>
  )
}

type SavedLabelOptionProps = { cardId: string; label: LabelData; isAttached: boolean }

function SavedLabelOption({ cardId, label, isAttached }: SavedLabelOptionProps) {
  const { run, isPending } = useAction(setCardLabel)
  return (
    <LabelOption
      label={label}
      // While saving, show the state it is changing to.
      isChecked={isPending ? !isAttached : isAttached}
      disabled={isPending}
      onChange={(attached) => run({ cardId, labelId: label.id, attached })}
    />
  )
}
