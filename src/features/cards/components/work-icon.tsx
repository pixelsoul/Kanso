import { ListTodo } from "lucide-react"
import { cn } from "@/lib/utils"

type WorkIconProps = { overdue: number; hasNew: boolean }

/** How many cards are overdue, and a dot when some are new. Only for the eye: the button says it too. */
export function WorkIcon({ overdue, hasNew }: WorkIconProps) {
  return (
    <span aria-hidden className="relative shrink-0">
      <ListTodo className="size-5" />
      {overdue > 0 && (
        <span className="absolute -top-2 left-3.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[0.6875rem] font-semibold text-white">
          {overdue > 99 ? "99+" : overdue}
        </span>
      )}
      {hasNew && (
        <span
          className={cn(
            "absolute -top-1.5 size-2 rounded-full bg-primary",
            // The number needs the usual corner.
            overdue > 0 ? "-left-1.5" : "-right-1.5",
          )}
        />
      )}
    </span>
  )
}
