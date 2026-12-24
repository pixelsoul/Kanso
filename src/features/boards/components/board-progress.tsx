import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { cn } from "@/lib/utils"
import type { BoardSummary } from "../queries"

/** Where a board's cards are: a bar divided between its columns, and how many each one has. */
export function BoardProgress({ columns }: Pick<BoardSummary, "columns">) {
  const filled = columns.filter((column) => column.cardCount > 0)

  return (
    <span className="grid grid-cols-1 gap-4">
      <span aria-hidden className="flex h-2 gap-1">
        {filled.length === 0 && <span className="flex-1 rounded-full bg-muted" />}
        {filled.map(({ id, color, cardCount }) => (
          <span
            key={id}
            style={{ flexGrow: cardCount }}
            className={cn("min-w-2 basis-0 rounded-full", LABEL_COLOR_CLASSES[color].swatch)}
          />
        ))}
      </span>
      <span className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
        {filled.length === 0 && "No cards yet"}
        {filled.map(({ id, name, color, cardCount }) => (
          <span key={id} className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden
              className={cn("size-2 shrink-0 rounded-full", LABEL_COLOR_CLASSES[color].swatch)}
            />
            <span className="truncate">{name}</span>
            <span className="font-medium text-foreground">{cardCount}</span>
          </span>
        ))}
      </span>
    </span>
  )
}
