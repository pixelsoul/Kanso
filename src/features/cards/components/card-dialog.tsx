"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { CardAttachments } from "@/features/attachments/components/card-attachments"
import type { ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { CardComments } from "./card-comments"
import { CardDescription } from "./card-description"
import { CardHeader } from "./card-header"
import { CardSidebar } from "./card-sidebar"
import { CardSubtasks } from "./card-subtasks"

/** Escape in a text area or quick-add field shouldn't close the card and lose what was typed. */
const isHandlingEscape = ({ target }: KeyboardEvent) =>
  target instanceof Element && target.closest("textarea, [data-handles-escape]") !== null

type CardDialogProps = { card: CardData; column: ColumnSummary; onClose: () => void }

export function CardDialog({ card, column, onClose }: CardDialogProps) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl"
        // Without this the title is focused, and a stray key would edit it.
        onOpenAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => isHandlingEscape(event) && event.preventDefault()}
      >
        <CardHeader card={card} onClose={onClose} />
        {/* On phones everything scrolls together. Next to each other, each side scrolls by itself. */}
        <div className="grid min-h-0 grid-cols-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_22rem] md:grid-rows-[minmax(0,1fr)] md:overflow-hidden">
          <div className="min-w-0 divide-y px-6 py-7 md:overflow-y-auto md:px-8">
            <CardDescription cardId={card.id} description={card.description} />
            <CardSubtasks cardId={card.id} subtasks={card.subtasks} />
            <CardAttachments cardId={card.id} attachments={card.attachments} />
            <CardComments cardId={card.id} comments={card.comments} />
          </div>
          <div className="border-t bg-lane px-6 py-7 md:overflow-y-auto md:border-t-0 md:border-l">
            <CardSidebar card={card} column={column} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
