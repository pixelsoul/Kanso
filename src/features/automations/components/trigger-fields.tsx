"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { newTrigger, triggerChoices } from "../choices/trigger-choices"
import type { RuleOptions } from "../rule-options"
import type { Trigger } from "../schemas"
import { NumberField } from "./number-field"
import { ColumnSelect, LabelSelect, OptionalSelect } from "./rule-selects"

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
      {trigger.type === "finishedFor" && (
        <p className="text-sm text-muted-foreground">
          Also runs for cards that were finished longer ago than that.
        </p>
      )}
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
        <OptionalSelect
          label="Column"
          none="Any column"
          options={options.columns}
          value={trigger.columnId}
          onChange={(columnId) => onChange({ ...trigger, columnId })}
        />
      )
    case "moved":
    case "entered":
    case "left":
      return (
        <ColumnSelect
          options={options}
          value={trigger.columnId}
          onChange={(columnId) => onChange({ ...trigger, columnId })}
        />
      )
    case "crowded":
      return (
        <>
          <ColumnSelect
            options={options}
            value={trigger.columnId}
            onChange={(columnId) => onChange({ ...trigger, columnId })}
          />
          <NumberField
            label="Cards"
            before="more than"
            after="cards"
            min={1}
            max={1_000}
            value={trigger.count}
            onChange={(count) => onChange({ ...trigger, count })}
          />
        </>
      )
    case "labeled":
    case "unlabeled":
      return (
        <LabelSelect
          options={options}
          value={trigger.labelId}
          onChange={(labelId) => onChange({ ...trigger, labelId })}
        />
      )
    case "finishedFor":
      return (
        <NumberField
          label="Days"
          after="days since it was finished"
          min={1}
          value={trigger.days}
          onChange={(days) => onChange({ ...trigger, days })}
        />
      )
    case "due":
      return (
        <NumberField
          label="Days before"
          after="days before it is due"
          value={trigger.daysBefore}
          onChange={(daysBefore) => onChange({ ...trigger, daysBefore })}
        />
      )
    default:
      return null
  }
}
