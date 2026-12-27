"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/** A select can't have an empty value, so this stands for no filter. */
const EVERYTHING = "everything"

type FilterSelectProps = {
  label: string
  /** The choice that filters nothing. */
  everything: string
  options: { id: string; name: string }[]
  value: string | undefined
  onChange: (value: string | undefined) => void
}

export function FilterSelect({ label, everything, options, value, onChange }: FilterSelectProps) {
  return (
    <Select
      value={value ?? EVERYTHING}
      onValueChange={(chosen) => onChange(chosen === EVERYTHING ? undefined : chosen)}
    >
      <SelectTrigger aria-label={label} className="max-w-60 min-w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value={EVERYTHING}>{everything}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.id} value={option.id}>
            {option.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
