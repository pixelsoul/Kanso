import { CircleCheck } from "lucide-react"
import { LocalTime } from "@/components/shared/local-time"
import { cn } from "@/lib/utils"

type DoneBadgeProps = {
  /** Unknown for cards that were finished before this was kept. */
  doneAt: Date | null
  className?: string
}

/** Says that a card is finished, and when. */
export function DoneBadge({ doneAt, className }: DoneBadgeProps) {
  return (
    <span className={cn("flex items-center gap-1.5", className)}>
      <CircleCheck aria-hidden className="size-4 shrink-0 text-green-600 dark:text-green-500" />
      Done
      {doneAt && <LocalTime date={doneAt} />}
    </span>
  )
}
