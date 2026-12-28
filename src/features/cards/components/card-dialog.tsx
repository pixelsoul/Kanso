"use client"

import { LocalTime } from "@/components/shared/local-time"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CardAttachments } from "@/features/attachments/components/card-attachments"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { useBoard, type ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { CardComments } from "./card-comments"
import { CardDescription } from "./card-description"
import { CardSidebar } from "./card-sidebar"
import { CardSubtasks } from "./card-subtasks"
import { CardTitleField } from "./card-title-field"

/** Escape in a text area or quick-add field shouldn't close the card and lose what was typed. */
const isHandlingEscape = ({ target }: KeyboardEvent) =>
  target instanceof Element && target.closest("textarea, [data-handles-escape]") !== null

type CardDialogProps = { card: CardData; column: ColumnSummary; onClose: () => void }

export function CardDialog({ card, column, onClose }: CardDialogProps) {
  const { projectKey } = useBoard()
  const code = `${projectKey}-${card.number}`

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-4xl sm:p-8"
        // Without this the title is focused, and a stray key would edit it.
        onOpenAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => isHandlingEscape(event) && event.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center gap-3 pr-8 text-sm text-muted-foreground">
            <DialogTitle className="shrink-0 text-sm font-normal">
              {code}
              <span className="sr-only">: {card.title}</span>
            </DialogTitle>
            <UserAvatar user={card.createdBy} className="size-6 text-[0.625rem]" />
            <p className="flex min-w-0 flex-wrap gap-x-3">
              <span className="truncate">
                Created by {card.createdBy?.name ?? "a deleted user"}
              </span>
              <LocalTime date={card.createdAt} />
              {card.archivedAt && (
                <span className="font-medium text-foreground">
                  Archived <LocalTime date={card.archivedAt} />
                </span>
              )}
            </p>
          </div>
          <CardTitleField key={card.title} cardId={card.id} title={card.title} />
        </DialogHeader>
        <div className="grid gap-10 sm:grid-cols-[1fr_15rem]">
          <div className="grid min-w-0 grid-cols-1 content-start gap-9">
            <CardDescription cardId={card.id} description={card.description} />
            <CardSubtasks cardId={card.id} subtasks={card.subtasks} />
            <CardAttachments cardId={card.id} attachments={card.attachments} />
            <CardComments cardId={card.id} comments={card.comments} />
          </div>
          <CardSidebar card={card} column={column} onClose={onClose} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
