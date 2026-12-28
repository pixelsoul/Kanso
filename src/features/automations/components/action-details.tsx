"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { Textarea } from "@/components/ui/textarea"
import { PRIORITIES, PRIORITY_DISPLAY } from "@/features/cards/priorities"
import type { RuleOptions } from "../describe"
import type { Action } from "../schemas"
import { DaysField } from "./days-field"

const PRIORITY_CHOICES = PRIORITIES.map((id) => ({ id, name: PRIORITY_DISPLAY[id].label }))

type ActionDetailsProps = {
  action: Action
  options: RuleOptions
  onChange: (action: Action) => void
}

/** What a step still needs to know, such as which column. */
export function ActionDetails({ action, options, onChange }: ActionDetailsProps) {
  switch (action.type) {
    case "move":
      return (
        <ChoiceSelect
          label="Column"
          options={options.columns}
          value={action.columnId}
          placeholder="Choose a column"
          onChange={(columnId) => onChange({ ...action, columnId })}
        />
      )
    case "assign":
      return (
        <ChoiceSelect
          label="Member"
          options={options.members}
          value={action.userId}
          placeholder="Choose someone"
          onChange={(userId) => onChange({ ...action, userId })}
        />
      )
    case "priority":
      return (
        <ChoiceSelect
          label="Priority"
          options={PRIORITY_CHOICES}
          value={action.priority}
          onChange={(priority) => onChange({ ...action, priority })}
        />
      )
    case "addLabel":
    case "removeLabel":
      return (
        <ChoiceSelect
          label="Label"
          options={options.labels}
          value={action.labelId}
          placeholder="Choose a label"
          onChange={(labelId) => onChange({ ...action, labelId })}
        />
      )
    case "setDue":
      return (
        <DaysField
          label="Days later"
          after="days after this happens"
          value={action.days}
          onChange={(days) => onChange({ ...action, days })}
        />
      )
    case "addSubtasks":
      return (
        <Textarea
          aria-label="Subtasks"
          placeholder="One subtask per line"
          required
          value={action.titles.join("\n")}
          onChange={(event) => onChange({ ...action, titles: event.target.value.split("\n") })}
        />
      )
    case "remind":
      return (
        <p className="text-sm text-muted-foreground">
          Only if this server sends email, and unless they turned reminders off in their account.
        </p>
      )
    default:
      return null
  }
}
