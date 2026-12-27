"use client"

import type { ReactNode } from "react"
import { CheckSquare, MessageSquare, Paperclip } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { useBoard } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { DoneBadge } from "./done-badge"
import { DueDateBadge } from "./due-date-badge"

type CardTileFooterProps = { card: CardData; isDone: boolean }

/** When it is due or was done on the left, counts and who it is assigned to on the right. Nothing if all are empty. */
export function CardTileFooter({ card, isDone }: CardTileFooterProps) {
  const { members } = useBoard()
  const assignee = members.find((member) => member.id === card.assigneeId)
  const doneSubtasks = card.subtasks.filter((subtask) => subtask.isDone).length
  const hasCounts = [card.subtasks, card.attachments, card.comments].some((list) => list.length > 0)
  if (!isDone && !card.dueDate && !assignee && !hasCounts) return null

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      {isDone ? (
        <DoneBadge doneAt={card.doneAt} />
      ) : (
        card.dueDate && <DueDateBadge dueDate={card.dueDate} isDone={false} />
      )}
      <div className="ml-auto flex items-center gap-3">
        {card.subtasks.length > 0 && (
          <Count icon={<CheckSquare aria-label="Subtasks done" className="size-3.5" />}>
            {doneSubtasks}/{card.subtasks.length}
          </Count>
        )}
        {card.attachments.length > 0 && (
          <Count icon={<Paperclip aria-label="Attachments" className="size-3.5" />}>
            {card.attachments.length}
          </Count>
        )}
        {card.comments.length > 0 && (
          <Count icon={<MessageSquare aria-label="Comments" className="size-3.5" />}>
            {card.comments.length}
          </Count>
        )}
        {assignee && (
          <Hint text={`Assigned to ${assignee.name}`}>
            <span>
              <UserAvatar user={assignee} className="size-7" />
            </span>
          </Hint>
        )}
      </div>
    </div>
  )
}

function Count({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      {icon} {children}
    </span>
  )
}
