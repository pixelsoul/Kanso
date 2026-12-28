"use client"

import { Input } from "@/components/ui/input"

type DaysFieldProps = {
  label: string
  /** What the number means, after it. */
  after: string
  value: number
  onChange: (days: number) => void
}

export function DaysField({ label, after, value, onChange }: DaysFieldProps) {
  return (
    <div className="flex items-center gap-3">
      <Input
        type="number"
        aria-label={label}
        min={0}
        max={365}
        required
        className="w-24"
        // Empty while someone is typing another number.
        value={Number.isNaN(value) ? "" : value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <span className="text-muted-foreground">{after}</span>
    </div>
  )
}
