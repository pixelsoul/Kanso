"use client"

import { useState } from "react"
import { Archive, ArchiveRestore, History, Link2, Trash2 } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { MenuItem, MenuSeparator } from "@/components/shared/menu-parts"
import { activityPath } from "@/features/activity/filter"
import { useBoard } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { copyText } from "@/lib/copy-text"
import { deleteCard } from "./actions"
import { cardPath } from "./card-path"
import { useArchiving } from "./use-archiving"

/**
 * What can be done to a whole card, for each menu that offers it. Show `confirmation` outside the
 * menu, because it stays when the menu closes.
 */
export function useCardManagement(card: CardData, onGone?: () => void) {
  const { boardId, projectId } = useBoard()
  const { archive, restore, isPending } = useArchiving(card)
  const remove = useAction(deleteCard)
  const [isConfirming, setIsConfirming] = useState(false)

  const items = (
    <>
      <MenuItem onSelect={() => copyLink(cardPath(boardId, card.id))}>
        <Link2 /> Copy link
      </MenuItem>
      <MenuItem asChild>
        <Link href={activityPath(projectId, { cardId: card.id })}>
          <History /> View activity
        </Link>
      </MenuItem>
      {card.archivedAt ? (
        <MenuItem onSelect={() => restore(onGone)}>
          <ArchiveRestore /> Restore card
        </MenuItem>
      ) : (
        <MenuItem onSelect={() => archive(onGone)}>
          <Archive /> Archive card
        </MenuItem>
      )}
      <MenuSeparator />
      <MenuItem variant="destructive" onSelect={() => setIsConfirming(true)}>
        <Trash2 /> Delete card
      </MenuItem>
    </>
  )
  const confirmation = (
    <ConfirmDialog
      open={isConfirming}
      onOpenChange={setIsConfirming}
      title={`Delete "${card.title}"?`}
      description="This permanently deletes the card with its subtasks and comments."
      onConfirm={() => remove.run({ cardId: card.id }, { onSuccess: onGone })}
    />
  )
  return { items, confirmation, isPending: isPending || remove.isPending }
}

/** The board sends people on to the archive if the card is there by then. */
async function copyLink(path: string) {
  if (await copyText(`${window.location.origin}${path}`)) toast.success("Link copied.")
  else toast.error("Your browser didn't allow copying. Open the card and copy its address instead.")
}
