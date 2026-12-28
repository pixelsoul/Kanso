"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { actionChoices, newAction } from "../choices/action-choices"
import type { RuleOptions } from "../rule-options"
import type { Action, Trigger } from "../schemas"
import { ActionDetails } from "./action-details"
import { PartCard } from "./part-card"

type ActionFieldsProps = {
  action: Action
  trigger: Trigger
  options: RuleOptions
  onChange: (action: Action) => void
  /** Left out for the only step, as a rule needs one. */
  onRemove?: () => void
}

/** One step of a rule. */
export function ActionFields({ action, trigger, options, onChange, onRemove }: ActionFieldsProps) {
  return (
    <PartCard
      menu={
        <ChoiceSelect
          label="Then"
          options={actionChoices(options, trigger)}
          value={action.type}
          onChange={(type) => onChange(newAction(type, options))}
        />
      }
      removeLabel="Remove step"
      onRemove={onRemove}
    >
      <ActionDetails action={action} options={options} onChange={onChange} />
    </PartCard>
  )
}
