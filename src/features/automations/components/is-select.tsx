"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"

type IsSelectProps = {
  /** What to call it if it must be so, and if it must not. */
  names?: [string, string]
  value: boolean
  onChange: (value: boolean) => void
}

export function IsSelect({ names = ["is", "is not"], value, onChange }: IsSelectProps) {
  return (
    <ChoiceSelect
      label="Comparison"
      options={[
        { id: "yes", name: names[0] },
        { id: "no", name: names[1] },
      ]}
      value={value ? "yes" : "no"}
      onChange={(id) => onChange(id === "yes")}
    />
  )
}
