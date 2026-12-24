import { Flag } from "lucide-react"
import { cn } from "@/lib/utils"
import { PRIORITY_DISPLAY, type Priority } from "../priorities"

/** Outlined, so it stands apart from the filled labels beside it. */
export function PriorityTag({ priority }: { priority: Exclude<Priority, "none"> }) {
  const { label, className } = PRIORITY_DISPLAY[priority]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-current/35 px-2 py-0.5 text-xs font-medium",
        className,
      )}
    >
      <Flag aria-hidden className="size-3" /> {label}
    </span>
  )
}
