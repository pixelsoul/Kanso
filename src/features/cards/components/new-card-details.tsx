"use client"

import type { Dispatch, SetStateAction } from "react"
import { DatePicker } from "@/components/shared/date-picker"
import { useBoard } from "@/features/boards/components/board-context"
import { createLabel } from "@/features/labels/actions"
import { AttachedLabels } from "@/features/labels/components/attached-labels"
import { LabelOption } from "@/features/labels/components/label-option"
import { LabelPicker } from "@/features/labels/components/label-picker"
import { useAction } from "@/hooks/use-action"
import type { Priority } from "../priorities"
import { AssigneeSelect } from "./assignee-select"
import { PrioritySelect } from "./priority-select"

type Details = {
  description: string
  priority: Priority
  dueDate: string | null
  assigneeId: string | null
  labelIds: string[]
}

export const EMPTY_DETAILS: Details = {
  description: "",
  priority: "none",
  dueDate: null,
  assigneeId: null,
  labelIds: [],
}

type NewCardDetailsProps = { value: Details; onChange: Dispatch<SetStateAction<Details>> }

/** The details of a new card that are picked, not typed. Nothing is saved until it is created. */
export function NewCardDetails({ value, onChange }: NewCardDetailsProps) {
  const { projectId } = useBoard()
  const newLabel = useAction(createLabel)
  const change = (changes: Partial<Details>) => onChange((current) => ({ ...current, ...changes }))

  function setLabel(labelId: string, isChecked: boolean) {
    onChange((current) => {
      const others = current.labelIds.filter((id) => id !== labelId)
      return { ...current, labelIds: isChecked ? [...others, labelId] : others }
    })
  }

  return (
    <>
      {value.labelIds.length > 0 && <AttachedLabels labelIds={value.labelIds} />}
      <div className="flex flex-wrap gap-1.5">
        <LabelPicker
          isCreating={newLabel.isPending}
          onCreate={(fields, onSuccess) =>
            newLabel.run(
              { projectId, ...fields },
              {
                onSuccess: ({ id }) => {
                  setLabel(id, true)
                  onSuccess?.()
                },
              },
            )
          }
          renderOption={(label) => (
            <LabelOption
              label={label}
              isChecked={value.labelIds.includes(label.id)}
              onChange={(isChecked) => setLabel(label.id, isChecked)}
            />
          )}
        />
        <PrioritySelect
          compact
          ariaLabel="Priority"
          value={value.priority}
          onChange={(priority) => change({ priority })}
        />
        <DatePicker
          compact
          label="Due date"
          value={value.dueDate}
          onChange={(dueDate) => change({ dueDate })}
        />
        <AssigneeSelect
          compact
          value={value.assigneeId}
          onChange={(assigneeId) => change({ assigneeId })}
        />
      </div>
    </>
  )
}
