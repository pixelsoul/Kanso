"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { newTrigger, triggerChoices } from "../choices"
import type { RuleOptions } from "../describe"
import type { Trigger } from "../schemas"
import { DaysField } from "./days-field"

const ANY = "any"

type TriggerFieldsProps = {
  trigger: Trigger
  options: RuleOptions
  timeZone: string
  onChange: (trigger: Trigger) => void
}

export function TriggerFields({ trigger, options, timeZone, onChange }: TriggerFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-3">
      <ChoiceSelect
        label="When"
        options={triggerChoices(options)}
        value={trigger.type}
        onChange={(type) => onChange(newTrigger(type, options))}
      />
      <Details trigger={trigger} options={options} onChange={onChange} />
      {trigger.type === "due" && (
        <p className="text-sm text-muted-foreground">
          Runs as the day begins, in the time zone {timeZone.replaceAll("_", " ")}. A server admin
          can change that in Server settings. Finished cards are left alone.
        </p>
      )}
    </div>
  )
}

function Details({ trigger, options, onChange }: Omit<TriggerFieldsProps, "timeZone">) {
  switch (trigger.type) {
    case "created":
      return (
        <ChoiceSelect
          label="Column"
          options={[{ id: ANY, name: "Any column" }, ...options.columns]}
          value={trigger.columnId ?? ANY}
          placeholder="Choose a column"
          onChange={(id) => onChange({ ...trigger, columnId: id === ANY ? null : id })}
        />
      )
    case "moved":
      return (
        <ChoiceSelect
          label="Column"
          options={options.columns}
          value={trigger.columnId}
          placeholder="Choose a column"
          onChange={(columnId) => onChange({ ...trigger, columnId })}
        />
      )
    case "labeled":
      return (
        <ChoiceSelect
          label="Label"
          options={options.labels}
          value={trigger.labelId}
          placeholder="Choose a label"
          onChange={(labelId) => onChange({ ...trigger, labelId })}
        />
      )
    case "due":
      return (
        <DaysField
          label="Days before"
          after="days before it is due"
          value={trigger.daysBefore}
          onChange={(daysBefore) => onChange({ ...trigger, daysBefore })}
        />
      )
    case "finished":
      return null
  }
}
