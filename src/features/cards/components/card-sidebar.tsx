"use client"

import { useState } from "react"
import { History, Trash2 } from "lucide-react"
import Link from "next/link"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DatePicker } from "@/components/shared/date-picker"
import { Button } from "@/components/ui/button"
import { activityPath } from "@/features/activity/filter"
import { useBoard, type ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { CardLabels } from "@/features/labels/components/card-labels"
import { useAction } from "@/hooks/use-action"
import { deleteCard, updateCard } from "../actions"
import { ArchiveCardButton } from "./archive-card-button"
import { AssigneeSelect } from "./assignee-select"
import { CardSection } from "./card-section"
import { ColumnSelect } from "./column-select"
import { DoneBadge } from "./done-badge"
import { PrioritySelect } from "./priority-select"

type CardSidebarProps = { card: CardData; column: ColumnSummary; onClose: () => void }

export function CardSidebar({ card, column, onClose }: CardSidebarProps) {
  const { projectId } = useBoard()
  const update = useAction(updateCard)

  return (
    <aside className="grid content-start gap-7">
      <CardSection title="Assigned to">
        <AssigneeSelect
          value={card.assigneeId}
          onChange={(assigneeId) => update.run({ cardId: card.id, assigneeId })}
        />
      </CardSection>
      <CardSection title="Labels">
        <CardLabels cardId={card.id} labelIds={card.cardLabels.map(({ labelId }) => labelId)} />
      </CardSection>
      <CardSection title="Column">
        {card.archivedAt ? (
          <p>{column.name}</p>
        ) : (
          <ColumnSelect cardId={card.id} columnId={column.id} />
        )}
        {column.isDone && (
          <DoneBadge doneAt={card.doneAt} className="text-sm text-muted-foreground" />
        )}
      </CardSection>
      <CardSection title="Priority">
        <PrioritySelect
          ariaLabel="Priority"
          value={card.priority}
          onChange={(priority) => update.run({ cardId: card.id, priority })}
        />
      </CardSection>
      <CardSection title="Due date">
        <DatePicker
          label="Due date"
          value={card.dueDate}
          onChange={(dueDate) => update.run({ cardId: card.id, dueDate })}
        />
      </CardSection>
      <div className="grid justify-items-start gap-3">
        <Button variant="outline" asChild>
          <Link href={activityPath(projectId, { cardId: card.id })}>
            <History /> View activity
          </Link>
        </Button>
        <ArchiveCardButton card={card} onDone={onClose} />
        <DeleteCardButton card={card} onDeleted={onClose} />
      </div>
    </aside>
  )
}

function DeleteCardButton({ card, onDeleted }: { card: CardData; onDeleted: () => void }) {
  const [isConfirming, setIsConfirming] = useState(false)
  const { run, isPending } = useAction(deleteCard)
  return (
    <>
      <Button variant="destructive" disabled={isPending} onClick={() => setIsConfirming(true)}>
        <Trash2 /> Delete card
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete "${card.title}"?`}
        description="This permanently deletes the card with its subtasks and comments."
        onConfirm={() => run({ cardId: card.id }, { onSuccess: onDeleted })}
      />
    </>
  )
}
