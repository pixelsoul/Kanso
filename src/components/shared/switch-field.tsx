"use client"

import { useId } from "react"
import { Switch } from "@/components/ui/switch"

type SwitchFieldProps = {
  label: string
  description: string
  checked: boolean
  isPending: boolean
  onChange: (checked: boolean) => void
}

/** A setting that is on or off and saves right away. */
export function SwitchField({
  label,
  description,
  checked,
  isPending,
  onChange,
}: SwitchFieldProps) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-6 rounded-xl border p-5">
      <div className="grid gap-1">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <p id={`${id}-description`} className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Switch
        id={id}
        aria-describedby={`${id}-description`}
        // While saving, show the state it is changing to.
        checked={isPending ? !checked : checked}
        disabled={isPending}
        onCheckedChange={onChange}
      />
    </div>
  )
}
