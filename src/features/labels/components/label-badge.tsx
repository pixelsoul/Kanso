import { cn } from "@/lib/utils"
import { LABEL_COLOR_CLASSES, type LabelColor } from "../colors"

type LabelBadgeProps = { label: { name: string; color: LabelColor } }

export function LabelBadge({ label }: LabelBadgeProps) {
  return (
    <span
      className={cn(
        "inline-block max-w-full truncate rounded-md px-2 py-0.5 text-xs font-medium",
        LABEL_COLOR_CLASSES[label.color].badge,
      )}
    >
      {label.name}
    </span>
  )
}
