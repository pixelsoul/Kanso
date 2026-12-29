import { format, isSameYear, nextMonday, parseISO } from "date-fns"
import { shiftDay } from "@/lib/shift-day"

type DueDateChoice = { name: string; day: string; text: string }

/** Common days to pick without a calendar. Another day that is already set comes first. */
export function dueDateChoices(today: string, current: string | null): DueDateChoice[] {
  const describe = (day: string) => {
    const date = parseISO(day)
    return format(date, isSameYear(date, parseISO(today)) ? "EEE, MMM d" : "EEE, MMM d, yyyy")
  }
  const choices = [
    { name: "Today", day: today },
    { name: "Tomorrow", day: shiftDay(today, 1) },
    { name: "Next week", day: format(nextMonday(parseISO(today)), "yyyy-MM-dd") },
  ]
  const isOther = current !== null && !choices.some(({ day }) => day === current)
  return [...(isOther ? [{ name: "Current", day: current }] : []), ...choices].map((choice) => ({
    ...choice,
    text: describe(choice.day),
  }))
}
