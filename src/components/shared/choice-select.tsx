"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type ChoiceSelectProps<Id extends string> = {
  label: string
  options: { id: Id; name: string; disabled?: boolean }[]
  value: Id
  /** Shown when the value is not among the options. */
  placeholder?: string
  onChange: (value: Id) => void
  className?: string
}

/** A choice of one from a list. */
export function ChoiceSelect<Id extends string>({
  label,
  options,
  value,
  placeholder,
  onChange,
  className,
}: ChoiceSelectProps<Id>) {
  const isKnown = options.some((option) => option.id === value)
  return (
    <Select value={isKnown ? value : ""} onValueChange={(chosen) => onChange(chosen as Id)}>
      <SelectTrigger aria-label={label} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-[min(28rem,var(--radix-select-content-available-height))]">
        {options.map(({ id, name, disabled }) => (
          <SelectItem key={id} value={id} disabled={disabled}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
