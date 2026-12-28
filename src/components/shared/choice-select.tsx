"use client"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type Choice<Id extends string> = {
  id: Id
  name: string
  /** Choices of a group stand together under its name. Give it to all of them, or none. */
  group?: string
  disabled?: boolean
}

type ChoiceSelectProps<Id extends string> = {
  label: string
  options: Choice<Id>[]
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
  const groups = [...new Set(options.map(({ group }) => group))]
  return (
    <Select value={isKnown ? value : ""} onValueChange={(chosen) => onChange(chosen as Id)}>
      <SelectTrigger aria-label={label} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        position="popper"
        className="max-h-[min(28rem,var(--radix-select-content-available-height))]"
      >
        {groups.map((group) => (
          <SelectGroup key={group ?? ""}>
            {group && <SelectLabel>{group}</SelectLabel>}
            {options
              .filter((option) => option.group === group)
              .map(({ id, name, disabled }) => (
                <SelectItem key={id} value={id} disabled={disabled}>
                  {name}
                </SelectItem>
              ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
