"use client"

import { useState } from "react"
import { FormDialog } from "@/components/shared/form-dialog"
import { useKeyedList } from "@/hooks/use-keyed-list"
import { newAction } from "../choices/action-choices"
import { newCondition } from "../choices/condition-choices"
import { describeRule } from "../describe"
import type { RuleOptions } from "../rule-options"
import { MAX_ACTIONS, MAX_CONDITIONS, type Action, type Rule } from "../schemas"
import { ActionFields } from "./action-fields"
import { ConditionFields } from "./condition-fields"
import { PartList } from "./part-list"
import { TriggerFields } from "./trigger-fields"

type RuleDialogProps = {
  title: string
  submitLabel: string
  initialRule: Rule
  options: RuleOptions
  timeZone: string
  isPending: boolean
  onSubmit: (rule: Rule) => void
  onClose: () => void
}

/** Mount it to open it, so it starts fresh each time. */
export function RuleDialog({
  title,
  submitLabel,
  initialRule,
  options,
  timeZone,
  isPending,
  onSubmit,
  onClose,
}: RuleDialogProps) {
  const [trigger, setTrigger] = useState(initialRule.trigger)
  const conditions = useKeyedList(initialRule.conditions)
  const steps = useKeyedList(initialRule.actions)
  const rule = { trigger, conditions: conditions.values, actions: steps.values.map(tidy) }

  return (
    <FormDialog
      open
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={title}
      submitLabel={submitLabel}
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
      isPending={isPending}
      onSubmit={() => onSubmit(rule)}
    >
      <fieldset className="grid min-w-0 grid-cols-1 gap-3">
        <legend className="mb-2 font-medium">When</legend>
        <TriggerFields
          trigger={trigger}
          options={options}
          timeZone={timeZone}
          onChange={setTrigger}
        />
      </fieldset>
      <PartList
        title="Only if"
        addLabel="Add condition"
        onAdd={() => conditions.add(newCondition("priority", options))}
        isFull={conditions.items.length >= MAX_CONDITIONS}
      >
        {conditions.items.map(({ key, value }) => (
          <ConditionFields
            key={key}
            condition={value}
            trigger={trigger}
            options={options}
            onChange={(changed) => conditions.change(key, changed)}
            onRemove={() => conditions.remove(key)}
          />
        ))}
      </PartList>
      <PartList
        title="Then"
        addLabel="Add step"
        onAdd={() => steps.add(newAction("priority", options))}
        isFull={steps.items.length >= MAX_ACTIONS}
      >
        {steps.items.map(({ key, value }) => (
          <ActionFields
            key={key}
            action={value}
            trigger={trigger}
            options={options}
            onChange={(changed) => steps.change(key, changed)}
            onRemove={steps.items.length > 1 ? () => steps.remove(key) : undefined}
          />
        ))}
      </PartList>
      <p className="rounded-xl bg-muted p-4 leading-relaxed break-words text-muted-foreground">
        {describeRule(rule, options)}
      </p>
    </FormDialog>
  )
}

/** Without the empty lines someone left between subtasks. */
const tidy = (action: Action): Action =>
  action.type === "addSubtasks"
    ? { ...action, titles: action.titles.filter((title) => title.trim()) }
    : action
