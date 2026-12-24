export const PRIORITIES = ["none", "low", "medium", "high", "urgent"] as const

export type Priority = (typeof PRIORITIES)[number]

type PriorityDisplay = { label: string; className: string }

export const PRIORITY_DISPLAY: Record<Priority, PriorityDisplay> = {
  none: { label: "No priority", className: "text-muted-foreground" },
  low: { label: "Low", className: "text-blue-600 dark:text-blue-400" },
  medium: { label: "Medium", className: "text-amber-600 dark:text-amber-400" },
  high: { label: "High", className: "text-orange-600 dark:text-orange-400" },
  urgent: { label: "Urgent", className: "text-red-600 dark:text-red-400" },
}
