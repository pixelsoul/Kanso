"use client"

import { LocalTime } from "@/components/shared/local-time"
import { DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { useBoard } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { CardMenu } from "./card-menu"
import { CardTitleField } from "./card-title-field"

/** The top of the card dialog. It stays in place while the rest scrolls. */
export function CardHeader({ card, onClose }: { card: CardData; onClose: () => void }) {
  const { projectKey } = useBoard()
  return (
    <DialogHeader className="shrink-0 gap-3 border-b px-6 pt-4 pb-5 md:px-8">
      {/* On the right is the dialog's own close button. */}
      <div className="flex min-h-8 items-center gap-3 pr-7 text-sm md:pr-5 text-muted-foreground">
        <DialogTitle className="shrink-0 rounded-md bg-muted px-2 py-1 font-sans text-xs font-semibold text-foreground">
          {projectKey}-{card.number}
          <span className="sr-only">: {card.title}</span>
        </DialogTitle>
        <UserAvatar user={card.createdBy} className="size-6 text-[0.625rem]" />
        <p className="flex min-w-0 flex-1 flex-wrap gap-x-3">
          <span className="truncate">Created by {card.createdBy?.name ?? "a deleted user"}</span>
          <LocalTime date={card.createdAt} />
          {card.archivedAt && (
            <span className="font-medium text-foreground">
              Archived <LocalTime date={card.archivedAt} />
            </span>
          )}
        </p>
        <div className="self-start">
          <CardMenu card={card} onClose={onClose} />
        </div>
      </div>
      <CardTitleField key={card.title} cardId={card.id} title={card.title} />
    </DialogHeader>
  )
}
