"use client"

import { Archive, ArchiveRestore } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { CardData } from "@/features/boards/queries"
import { useArchiving } from "../use-archiving"

/** Archives the card, or puts it back if it is archived. */
export function ArchiveCardButton({ card, onDone }: { card: CardData; onDone: () => void }) {
  const { archive, restore, isPending } = useArchiving(card)
  return card.archivedAt ? (
    <Button variant="outline" disabled={isPending} onClick={() => restore(onDone)}>
      <ArchiveRestore /> Restore card
    </Button>
  ) : (
    <Button variant="outline" disabled={isPending} onClick={() => archive(onDone)}>
      <Archive /> Archive card
    </Button>
  )
}
