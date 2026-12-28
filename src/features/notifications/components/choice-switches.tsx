"use client"

import { SwitchField } from "@/components/shared/switch-field"
import { useAction } from "@/hooks/use-action"
import { setNotificationChoice } from "../actions"
import { NOTIFICATIONS, type NotificationKind } from "../kinds"

type Choice = { kind: NotificationKind; isOn: boolean }

export function ChoiceSwitches({ choices }: { choices: Choice[] }) {
  return (
    <div className="grid gap-3">
      {choices.map((choice) => (
        <ChoiceSwitch key={choice.kind} {...choice} />
      ))}
    </div>
  )
}

function ChoiceSwitch({ kind, isOn }: Choice) {
  const { run, isPending } = useAction(setNotificationChoice)
  const { label, description } = NOTIFICATIONS[kind]
  return (
    <SwitchField
      label={label}
      description={description}
      checked={isOn}
      isPending={isPending}
      onChange={(isOn) => run({ kind, isOn })}
    />
  )
}
