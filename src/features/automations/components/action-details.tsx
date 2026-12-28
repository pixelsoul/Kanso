"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { Textarea } from "@/components/ui/textarea"
import type { RuleOptions } from "../rule-options"
import type { Action } from "../schemas"
import { NumberField } from "./number-field"
import { Pair } from "./pair"
import { ColumnSelect, LabelSelect, MemberSelect, PrioritySelect } from "./rule-selects"

const PLACES = [
  { id: "top" as const, name: "To the top" },
  { id: "bottom" as const, name: "To the bottom" },
]
const DIRECTIONS = [
  { id: "later" as const, name: "days later" },
  { id: "earlier" as const, name: "days earlier" },
]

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
        <Pair>
          <ChoiceSelect
            label="Place"
            options={PLACES}
            value={action.place ?? "bottom"}
            onChange={(place) => onChange({ ...action, place })}
          />
          <ColumnSelect
            options={options}
            value={action.columnId}
            onChange={(columnId) => onChange({ ...action, columnId })}
          />
        </Pair>
      )
    case "reorder":
      return (
        <ChoiceSelect
          label="Place"
          options={PLACES}
          value={action.place}
          onChange={(place) => onChange({ ...action, place })}
        />
      )
    case "assign":
      return (
        <MemberSelect
          options={options}
          value={action.userId}
          onChange={(userId) => onChange({ ...action, userId })}
        />
      )
    case "priority":
      return (
        <PrioritySelect
          value={action.priority}
          onChange={(priority) => onChange({ ...action, priority })}
        />
      )
    case "addLabel":
    case "removeLabel":
      return (
        <LabelSelect
          options={options}
          value={action.labelId}
          onChange={(labelId) => onChange({ ...action, labelId })}
        />
      )
    case "setDue":
      return (
        <NumberField
          label="Days later"
          after="days after this happens"
          value={action.days}
          onChange={(days) => onChange({ ...action, days })}
        />
      )
    case "shiftDue":
      return (
        <>
          <div className="flex items-center gap-3">
            <NumberField
              label="Days"
              min={1}
              value={action.days}
              onChange={(days) => onChange({ ...action, days })}
            />
            <ChoiceSelect
              label="Direction"
              options={DIRECTIONS}
              value={action.direction}
              onChange={(direction) => onChange({ ...action, direction })}
              className="min-w-0 flex-1"
            />
          </div>
          <Note>Cards without a due date are left alone.</Note>
        </>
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
    case "comment":
      return (
        <Textarea
          aria-label="Comment"
          placeholder="What the comment says"
          required
          maxLength={5_000}
          value={action.body}
          onChange={(event) => onChange({ ...action, body: event.target.value })}
        />
      )
    case "email":
      return (
        <>
          <MemberSelect
            options={options}
            value={action.userId}
            onChange={(userId) => onChange({ ...action, userId })}
          />
          <Textarea
            aria-label="Message"
            placeholder="What the email says"
            required
            maxLength={1_000}
            value={action.message}
            onChange={(event) => onChange({ ...action, message: event.target.value })}
          />
          <EmailNote />
        </>
      )
    case "remind":
      return <EmailNote />
    default:
      return null
  }
}

const Note = ({ children }: { children: string }) => (
  <p className="text-sm text-muted-foreground">{children}</p>
)

const EmailNote = () => (
  <Note>
    Only if this server sends email, and unless they turned messages from automations off in their
    account.
  </Note>
)
