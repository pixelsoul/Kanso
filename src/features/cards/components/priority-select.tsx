"use client"

import { Flag } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { PRIORITIES, PRIORITY_DISPLAY, type Priority } from "../priorities"
import { COMPACT_TRIGGER } from "./compact-trigger"

const ANY = "any"

type PrioritySelectProps<Value> = {
  ariaLabel: string
  value: Value
  onChange: (value: Value) => void
  /** Small enough to sit in a row with other choices. */
  compact?: boolean
  className?: string
}

/** Pass `anyLabel` for filtering: it adds a choice that means "don't filter", given as null. */
export function PrioritySelect(
  props:
    | (PrioritySelectProps<Priority> & { anyLabel?: undefined })
    | (PrioritySelectProps<Priority | null> & { anyLabel: string }),
) {
  function change(value: string) {
    if (value !== ANY) props.onChange(value as Priority)
    else if (props.anyLabel !== undefined) props.onChange(null)
  }

  return (
    <Select value={props.value ?? ANY} onValueChange={change}>
      <SelectTrigger
        aria-label={props.ariaLabel}
        className={cn(props.compact ? COMPACT_TRIGGER : "min-w-32", props.className)}
      >
        <SelectValue>
          {props.compact ? (
            <CompactValue value={props.value ?? "none"} />
          ) : props.value ? (
            <FlaggedValue value={props.value} />
          ) : (
            props.anyLabel
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent position={props.compact ? "popper" : undefined}>
        {props.anyLabel && <SelectItem value={ANY}>{props.anyLabel}</SelectItem>}
        {PRIORITIES.map((priority) => (
          <SelectItem key={priority} value={priority}>
            {PRIORITY_DISPLAY[priority].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function FlaggedValue({ value }: { value: Priority }) {
  const { label, className } = PRIORITY_DISPLAY[value]
  return (
    <>
      <Flag aria-hidden className={cn("size-4", className)} /> {label}
    </>
  )
}

function CompactValue({ value }: { value: Priority }) {
  const { label, className } = PRIORITY_DISPLAY[value]
  const isSet = value !== "none"
  return (
    <span className={cn("flex items-center gap-1", isSet && className)}>
      <Flag aria-hidden className="size-3.5 text-current" /> {isSet ? label : "Priority"}
    </span>
  )
}
