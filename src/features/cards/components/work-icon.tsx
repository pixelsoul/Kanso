import { ListTodo } from "lucide-react"
import { cn } from "@/lib/utils"

type WorkIconProps = {
  overdue: number
  unseen: number
  /** The dot stands in for `WorkCount`, so a row only shows it when collapsed. */
  isRow: boolean
}

/** A dot when something is overdue or new. Only for the eye: the button says it too. */
export function WorkIcon({ overdue, unseen, isRow }: WorkIconProps) {
  return (
    <span aria-hidden className="relative shrink-0">
      <ListTodo className="size-5" />
      {overdue + unseen > 0 && (
        <span
          className={cn(
            "absolute -top-1 -right-1 size-2 rounded-full",
            overdue > 0 ? "bg-red-500/80 dark:bg-red-400/80" : "bg-primary",
            isRow && "hidden nav-collapsed:block",
          )}
        />
      )}
    </span>
  )
}
