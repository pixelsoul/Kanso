"use client"

import { CalendarDays, CircleUser, Columns3, Flag, Tag } from "lucide-react"
import { DatePicker } from "@/components/shared/date-picker"
import type { ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { CardLabels } from "@/features/labels/components/card-labels"
import { useAction } from "@/hooks/use-action"
import { updateCard } from "../actions"
import { AssigneeSelect } from "./assignee-select"
import { CardProperty } from "./card-property"
import { ColumnSelect } from "./column-select"
import { DoneBadge } from "./done-badge"
import { PrioritySelect } from "./priority-select"

/** The details of a card that are picked, not typed. Every change is saved right away. */
export function CardSidebar({ card, column }: { card: CardData; column: ColumnSummary }) {
  const { run } = useAction(updateCard)

  return (
    <aside aria-label="Details">
      <h3 className="mb-4 flex min-h-7 items-center text-base font-semibold">Details</h3>
      <dl className="grid gap-4">
        <CardProperty icon={Columns3} name="Column">
          {card.archivedAt ? (
            <p>{column.name}</p>
          ) : (
            <ColumnSelect cardId={card.id} columnId={column.id} />
          )}
          {column.isDone && (
            <DoneBadge doneAt={card.doneAt} className="text-xs text-muted-foreground" />
          )}
        </CardProperty>
        <CardProperty icon={CircleUser} name="Assigned">
          <AssigneeSelect
            value={card.assigneeId}
            onChange={(assigneeId) => run({ cardId: card.id, assigneeId })}
          />
        </CardProperty>
        <CardProperty icon={Flag} name="Priority">
          <PrioritySelect
            ariaLabel="Priority"
            className="w-full"
            value={card.priority}
            onChange={(priority) => run({ cardId: card.id, priority })}
          />
        </CardProperty>
        <CardProperty icon={CalendarDays} name="Due date">
          <DatePicker
            label="Due date"
            value={card.dueDate}
            onChange={(dueDate) => run({ cardId: card.id, dueDate })}
          />
        </CardProperty>
        <CardProperty icon={Tag} name="Labels">
          <CardLabels cardId={card.id} labelIds={card.cardLabels.map(({ labelId }) => labelId)} />
        </CardProperty>
      </dl>
    </aside>
  )
}
