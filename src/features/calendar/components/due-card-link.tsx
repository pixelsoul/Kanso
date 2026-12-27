"use client"

import Link from "next/link"
import { parseISO } from "date-fns"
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
          "block rounded-md border bg-card px-2 py-1.5 text-xs hover:bg-muted",
          status && DUE_STATUS_CLASSES[status],
          card.isDone && "text-muted-foreground line-through",
        )}
      >
        <span className="line-clamp-2 break-words">{card.title}</span>
        {status === "overdue" && <span className="sr-only">(overdue)</span>}
      </Link>
    </Hint>
  )
}
