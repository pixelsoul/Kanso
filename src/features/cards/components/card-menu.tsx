"use client"

import { useState } from "react"
import { Archive, ArchiveRestore, History, MoreHorizontal, Trash2 } from "lucide-react"
import Link from "next/link"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { activityPath } from "@/features/activity/filter"
import { useBoard } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { deleteCard } from "../actions"
import { useArchiving } from "../use-archiving"

/** The "…" menu with what can be done to a whole card. */
export function CardMenu({ card, onClose }: { card: CardData; onClose: () => void }) {
  const { projectId } = useBoard()
  const { archive, restore, isPending } = useArchiving(card)
  const remove = useAction(deleteCard)
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <>
      <DropdownMenu>
        <Hint text="Options">
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Card options"
              disabled={isPending || remove.isPending}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
        </Hint>
        <DropdownMenuContent align="end" className="w-auto min-w-48">
          <DropdownMenuItem asChild>
            <Link href={activityPath(projectId, { cardId: card.id })}>
              <History /> View activity
            </Link>
          </DropdownMenuItem>
          {card.archivedAt ? (
            <DropdownMenuItem onSelect={() => restore(onClose)}>
              <ArchiveRestore /> Restore card
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => archive(onClose)}>
              <Archive /> Archive card
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setIsConfirming(true)}>
            <Trash2 /> Delete card
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete "${card.title}"?`}
        description="This permanently deletes the card with its subtasks and comments."
        onConfirm={() => remove.run({ cardId: card.id }, { onSuccess: onClose })}
      />
    </>
  )
}
