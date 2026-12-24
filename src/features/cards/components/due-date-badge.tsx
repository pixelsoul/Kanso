"use client"

import { CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"
import { describeDueDate, type DueStatus } from "../due-date"

export const DUE_STATUS_CLASSES: Record<DueStatus, string> = {
  done: "",
  overdue: "font-medium text-red-600 dark:text-red-400",
  soon: "font-medium text-amber-600 dark:text-amber-400",
  later: "",
}

export function DueDateBadge({ dueDate, isDone }: { dueDate: string; isDone: boolean }) {
  const { text, status } = describeDueDate(dueDate, isDone)
  return (
    // "Today" can differ between the server's time zone and the browser's.
    <span suppressHydrationWarning className={cn("flex items-center gap-1.5", DUE_STATUS_CLASSES[status])}>
      <CalendarDays aria-label={status === "overdue" ? "Overdue" : "Due"} className="size-3.5" />
      {text}
    </span>
  )
}
