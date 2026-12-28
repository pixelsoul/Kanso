"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { FormDialog } from "@/components/shared/form-dialog"
import { Button } from "@/components/ui/button"
import { newAction } from "../choices"
import type { RuleOptions } from "../describe"
import type { Action, Rule } from "../schemas"
import { ActionFields } from "./action-fields"
import { TriggerFields } from "./trigger-fields"

const MAX_STEPS = 10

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
  const [steps, setSteps] = useState(() =>
    initialRule.actions.map((action, key) => ({ key, action })),
  )

  const change = (key: number, action: Action) =>
    setSteps(steps.map((step) => (step.key === key ? { key, action } : step)))
  const add = () =>
    setSteps([
      ...steps,
      {
        key: Math.max(...steps.map((step) => step.key)) + 1,
        action: newAction("priority", options),
      },
    ])

  return (
    <FormDialog
      open
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={title}
      submitLabel={submitLabel}
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      isPending={isPending}
      onSubmit={() => onSubmit({ trigger, actions: steps.map((step) => tidy(step.action)) })}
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
      <fieldset className="grid min-w-0 grid-cols-1 gap-3">
        <legend className="mb-2 font-medium">Then</legend>
        <ol className="grid grid-cols-1 gap-3">
          {steps.map(({ key, action }) => (
            <ActionFields
              key={key}
              action={action}
              trigger={trigger}
              options={options}
              onChange={(changed) => change(key, changed)}
              onRemove={
                steps.length > 1
                  ? () => setSteps(steps.filter((step) => step.key !== key))
                  : undefined
              }
            />
          ))}
        </ol>
        {steps.length < MAX_STEPS && (
          <Button type="button" variant="ghost" className="justify-self-start" onClick={add}>
            <Plus /> Add step
          </Button>
        )}
      </fieldset>
    </FormDialog>
  )
}

/** Without the empty lines someone left between subtasks. */
const tidy = (action: Action): Action =>
  action.type === "addSubtasks"
    ? { ...action, titles: action.titles.filter((title) => title.trim()) }
    : action
