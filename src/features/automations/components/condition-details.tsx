"use client"

import type { RuleOptions } from "../rule-options"
import type { Condition } from "../schemas"
import { IsSelect } from "./is-select"
import { NumberField } from "./number-field"
import { Pair } from "./pair"
import {
  ColumnSelect,
  LabelSelect,
  MemberSelect,
  OptionalSelect,
  PrioritySelect,
} from "./rule-selects"

type ConditionDetailsProps = {
  condition: Condition
  options: RuleOptions
  onChange: (condition: Condition) => void
}

/** What a condition compares with. */
export function ConditionDetails({ condition, options, onChange }: ConditionDetailsProps) {
  switch (condition.type) {
    case "column":
      return (
        <Pair>
          <IsSelect value={condition.is} onChange={(is) => onChange({ ...condition, is })} />
          <ColumnSelect
            options={options}
            value={condition.columnId}
            onChange={(columnId) => onChange({ ...condition, columnId })}
          />
        </Pair>
      )
    case "label":
      return (
        <Pair>
          <IsSelect
            names={["has", "doesn’t have"]}
            value={condition.is}
            onChange={(is) => onChange({ ...condition, is })}
          />
          <LabelSelect
            options={options}
            value={condition.labelId}
            onChange={(labelId) => onChange({ ...condition, labelId })}
          />
        </Pair>
      )
    case "priority":
      return (
        <Pair>
          <IsSelect value={condition.is} onChange={(is) => onChange({ ...condition, is })} />
          <PrioritySelect
            value={condition.priority}
            onChange={(priority) => onChange({ ...condition, priority })}
          />
        </Pair>
      )
    case "minPriority":
      return (
        <PrioritySelect
          value={condition.priority}
          onChange={(priority) => onChange({ ...condition, priority })}
        />
      )
    case "assignee":
      return (
        <Pair>
          <IsSelect value={condition.is} onChange={(is) => onChange({ ...condition, is })} />
          <OptionalSelect
            label="Member"
            none="Nobody"
            options={options.members}
            value={condition.userId}
            onChange={(userId) => onChange({ ...condition, userId })}
          />
        </Pair>
      )
    case "actor":
      return (
        <Pair>
          <IsSelect value={condition.is} onChange={(is) => onChange({ ...condition, is })} />
          <MemberSelect
            options={options}
            value={condition.userId}
            onChange={(userId) => onChange({ ...condition, userId })}
          />
        </Pair>
      )
    case "hasDue":
    case "openSubtasks":
      return (
        <IsSelect
          names={["Yes", "No"]}
          value={condition.is}
          onChange={(is) => onChange({ ...condition, is })}
        />
      )
    case "dueWithin":
      return (
        <NumberField
          label="Days"
          before="within"
          after="days"
          value={condition.days}
          onChange={(days) => onChange({ ...condition, days })}
        />
      )
    case "overdue":
      return null
  }
}
