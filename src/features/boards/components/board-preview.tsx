import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { cn } from "@/lib/utils"
import type { BoardSummary } from "../queries"

const MAX_COLUMNS = 6
const MAX_CARDS = 4

/** A tiny drawing of the board: its columns in their colors, and roughly how full they are. */
export function BoardPreview({ columns }: Pick<BoardSummary, "columns">) {
  return (
    <div aria-hidden className="flex h-24 gap-2 rounded-lg bg-lane p-3">
      {columns.slice(0, MAX_COLUMNS).map((column) => (
        <div key={column.id} className="flex max-w-12 flex-1 flex-col gap-1.5">
          <span
            className={cn("h-1 shrink-0 rounded-full", LABEL_COLOR_CLASSES[column.color].swatch)}
          />
          {Array.from({ length: Math.min(column.cardCount, MAX_CARDS) }, (_, i) => (
            <span key={i} className="h-2.5 shrink-0 rounded-sm bg-foreground/15" />
          ))}
        </div>
      ))}
    </div>
  )
}
