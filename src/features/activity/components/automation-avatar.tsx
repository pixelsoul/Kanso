import { Zap } from "lucide-react"
import { cn } from "@/lib/utils"

/** Where a person's picture would be, for something a rule of a board did. */
export function AutomationAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-muted text-muted-foreground",
        className,
      )}
    >
      <Zap aria-hidden className="size-1/2" />
    </span>
  )
}
