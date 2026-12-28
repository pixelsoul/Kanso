"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { BoardContextProvider } from "@/features/boards/components/board-context"
import { toBoardContext, type BoardExtras } from "@/features/boards/to-board-context"
import type { BoardSetup, CardData } from "@/features/boards/queries"
import { CardDialog } from "@/features/cards/components/card-dialog"

type ArchivedCardDialogProps = {
  board: BoardSetup
  card: CardData & { columnId: string }
  extras: BoardExtras
  /** The archive as it was before the card was opened. */
  closeHref: string
}

export function ArchivedCardDialog({ board, card, extras, closeHref }: ArchivedCardDialogProps) {
  const router = useRouter()
  const context = useMemo(() => toBoardContext(board, extras), [board, extras])
  const column = board.columns.find(({ id }) => id === card.columnId)
  if (!column) return null
  return (
    <BoardContextProvider value={context}>
      <CardDialog
        key={card.id}
        card={card}
        column={column}
        onClose={() => router.replace(closeHref, { scroll: false })}
      />
    </BoardContextProvider>
  )
}
