"use client"

import { useState } from "react"
import { format, isThisYear, parseISO } from "date-fns"
import { CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type DatePickerProps = {
  label: string
  /** A plain day like 2027-01-31. */
  value: string | null
  onChange: (value: string | null) => void
  /** Small enough to sit in a row with other choices. */
  compact?: boolean
}

const describe = (date?: Date) =>
  date && format(date, isThisYear(date) ? "MMM d" : "MMM d, yyyy")

export function DatePicker({ label, value, onChange, compact }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const selected = value ? parseISO(value) : undefined
  const text = describe(selected) ?? (compact ? label : "Pick a date")

  function choose(date: Date | null) {
    setIsOpen(false)
    const day = date && format(date, "yyyy-MM-dd")
    if (day !== value) onChange(day)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size={compact ? "xs" : "default"}
          aria-label={selected ? `${label}: ${text}` : `${label}: none`}
          className={cn(
            !compact && "w-full justify-start px-3 font-normal",
            !compact && !selected && "text-muted-foreground",
          )}
        >
          <CalendarDays /> {text}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto gap-1 p-1"
        // The calendar focuses the selected day itself; the popover would focus the first button.
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <Calendar
          mode="single"
          required
          autoFocus
          selected={selected}
          defaultMonth={selected}
          onSelect={choose}
        />
        <div className="flex justify-between border-t p-1">
          <Button variant="ghost" size="sm" onClick={() => choose(new Date())}>
            Today
          </Button>
          <Button variant="ghost" size="sm" disabled={!selected} onClick={() => choose(null)}>
            Clear
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
