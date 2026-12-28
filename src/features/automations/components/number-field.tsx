"use client"

import { Input } from "@/components/ui/input"

type NumberFieldProps = {
  label: string
  /** What the number means, before and after it. */
  before?: string
  after?: string
  min?: number
  max?: number
  value: number
  onChange: (value: number) => void
}

export function NumberField({
  label,
  before,
  after,
  min = 0,
  max = 365,
  value,
  onChange,
}: NumberFieldProps) {
  return (
    <div className="flex items-center gap-3 text-muted-foreground">
      {before}
      <Input
        type="number"
        aria-label={label}
        min={min}
        max={max}
        required
        className="w-24 text-foreground"
        // Empty while someone is typing another number.
        value={Number.isNaN(value) ? "" : value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      {after}
    </div>
  )
}
