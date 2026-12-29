import type { ComponentProps, ReactNode } from "react"
import { CircleCheck } from "lucide-react"
import type { BoardColumnData } from "@/features/boards/queries"
import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { cn } from "@/lib/utils"

/** How a column looks, shared with the preview shown while dragging one. */
export function ColumnFrame({ header, children }: { header: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex w-lane flex-col gap-4 rounded-2xl bg-lane p-4">
      {header}
      {children}
    </div>
  )
}

type ColumnHeaderProps = Omit<ComponentProps<"div">, "children"> & {
  column: BoardColumnData
  dragHandle?: ReactNode
  /** Buttons across from the name. */
  actions?: ReactNode
}

export function ColumnHeader({
  column,
  dragHandle,
  actions,
  className,
  ...props
}: ColumnHeaderProps) {
  return (
    <div className={cn("flex min-h-9 items-center gap-2", className)} {...props}>
      {dragHandle}
      <span
        aria-hidden
        className={cn(
          "mr-1 h-5 w-1 shrink-0 rounded-full",
          LABEL_COLOR_CLASSES[column.color].swatch,
        )}
      />
      <h2 className="truncate font-medium">{column.name}</h2>
      {column.isDone && (
        <CircleCheck aria-label="Cards here are done" className="size-4 shrink-0 text-green-600" />
      )}
      <span className="text-sm text-muted-foreground">{column.cards.length}</span>
      <div className="ml-auto flex items-center gap-1">{actions}</div>
    </div>
  )
}
