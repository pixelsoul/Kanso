"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { conditionChoices, newCondition } from "../choices/condition-choices"
import type { RuleOptions } from "../rule-options"
import type { Condition, Trigger } from "../schemas"
import { ConditionDetails } from "./condition-details"
import { PartCard } from "./part-card"

type ConditionFieldsProps = {
  condition: Condition
  trigger: Trigger
  options: RuleOptions
  onChange: (condition: Condition) => void
  onRemove: () => void
}

/** One thing that must be so for a rule to run. */
export function ConditionFields({
  condition,
  trigger,
  options,
  onChange,
  onRemove,
}: ConditionFieldsProps) {
  return (
    <PartCard
      menu={
        <ChoiceSelect
          label="Only if"
          options={conditionChoices(options, trigger)}
          value={condition.type}
          onChange={(type) => onChange(newCondition(type, options))}
        />
      }
      removeLabel="Remove condition"
      onRemove={onRemove}
    >
      <ConditionDetails condition={condition} options={options} onChange={onChange} />
    </PartCard>
  )
}
