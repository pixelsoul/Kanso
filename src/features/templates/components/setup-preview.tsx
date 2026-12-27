import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { cn } from "@/lib/utils"
import type { BoardSetup } from "../board-setup"

/** The columns a new board gets, and the labels its project gets. */
export function SetupPreview({ columns, labels }: Pick<BoardSetup, "columns" | "labels">) {
  return (
    <span className="grid gap-1.5">
      <span className="flex flex-wrap gap-x-4 gap-y-1">
        {columns.map(({ name, color }, i) => (
          <span key={i} className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden
              className={cn("size-2 shrink-0 rounded-full", LABEL_COLOR_CLASSES[color].swatch)}
            />
            <span className="truncate">{name}</span>
          </span>
        ))}
      </span>
      {labels.length > 0 && (
        <span className="wrap-anywhere">Labels: {labels.map(({ name }) => name).join(", ")}</span>
      )}
    </span>
  )
}
