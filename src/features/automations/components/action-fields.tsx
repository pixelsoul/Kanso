"use client"

import { X } from "lucide-react"
import { ChoiceSelect } from "@/components/shared/choice-select"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { actionChoices, newAction } from "../choices"
import type { RuleOptions } from "../describe"
import type { Action, Trigger } from "../schemas"
import { ActionDetails } from "./action-details"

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
    <li className="grid grid-cols-1 gap-3 rounded-xl border p-4">
      <div className="flex items-center gap-2">
        <ChoiceSelect
          label="Then"
          options={actionChoices(options, trigger)}
          value={action.type}
          onChange={(type) => onChange(newAction(type, options))}
          className="min-w-0 flex-1"
        />
        {onRemove && (
          <Hint text="Remove step">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Remove step"
              onClick={onRemove}
            >
              <X />
            </Button>
          </Hint>
        )}
      </div>
      <ActionDetails action={action} options={options} onChange={onChange} />
    </li>
  )
}
