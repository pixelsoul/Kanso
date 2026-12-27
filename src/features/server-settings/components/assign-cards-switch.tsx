"use client"

import { SwitchField } from "@/components/shared/switch-field"
import { useAction } from "@/hooks/use-action"
import { updateServerSettings } from "../actions"

export function AssignCardsSwitch({ isOn }: { isOn: boolean }) {
  const { run, isPending } = useAction(updateServerSettings)
  return (
    <SwitchField
      label="Assign new cards to their creator"
      description="Unless they choose someone else, or nobody. Cards that already exist don't change."
      checked={isOn}
      isPending={isPending}
      onChange={(assignCardsToCreator) => run({ assignCardsToCreator })}
    />
  )
}
