"use client"

import Link from "next/link"
import { parseISO } from "date-fns"
import { CircleCheck } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { cardPath } from "@/features/cards/card-path"
import { DUE_STATUS_CLASSES } from "@/features/cards/components/due-date-badge"
import { describeDueDate } from "@/features/cards/due-date"
import { useToday } from "@/hooks/use-today"
import { cn } from "@/lib/utils"
import type { DueCard } from "../queries"

export function DueCardLink({ card }: { card: DueCard }) {
  const today = useToday()
  const status = today && describeDueDate(card.dueDate, card.isDone, parseISO(today)).status

  return (
    <Hint text={`${card.title} (${card.projectName} / ${card.boardName})`}>
      <Link
        href={cardPath(card.boardId, card.id)}
        className={cn(
          "grid grid-cols-1 gap-0.5 rounded-lg border bg-card px-2 py-2 text-sm transition-colors hover:bg-muted @[8rem]:px-3",
          status && DUE_STATUS_CLASSES[status],
          card.isDone && "text-muted-foreground",
        )}
      >
        <span className="line-clamp-2 break-words">
          {card.isDone && (
            <CircleCheck
              aria-label="Done"
              className="mr-1 inline size-3.5 align-[-0.15em] text-green-600 dark:text-green-500"
            />
          )}
          {card.title}
        </span>
        {/* Only where the day is wide enough. The tooltip always has it. */}
        <span className="hidden truncate text-xs font-normal text-muted-foreground @[13rem]:block">
          {card.projectName} / {card.boardName}
        </span>
        {status === "overdue" && <span className="sr-only">(overdue)</span>}
      </Link>
    </Hint>
  )
}
