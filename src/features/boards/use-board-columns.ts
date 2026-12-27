"use client"

import { moveCard } from "@/features/cards/actions"
import { moveColumn } from "@/features/columns/actions"
import { useAction } from "@/hooks/use-action"
import { useSyncedState } from "@/hooks/use-synced-state"
import { placeOfCard } from "./board-state"
import type { BoardColumnData } from "./queries"

/** The board's columns, with moves shown immediately. */
export function useBoardColumns(serverColumns: BoardColumnData[]) {
  const cardMove = useAction(moveCard)
  const columnMove = useAction(moveColumn)
  const isSaving = cardMove.isPending || columnMove.isPending
  const [columns, setColumns] = useSyncedState(serverColumns, isSaving)

  const onError = () => setColumns(serverColumns)

  function saveCardMove(moved: BoardColumnData[], cardId: string) {
    const place = placeOfCard(moved, cardId)
    if (place) cardMove.run({ cardId, ...place }, { onError })
  }

  function saveColumnMove(moved: BoardColumnData[], columnId: string) {
    const index = moved.findIndex((column) => column.id === columnId)
    columnMove.run({ columnId, beforeColumnId: moved[index + 1]?.id ?? null }, { onError })
  }

  return { columns, setColumns, saveCardMove, saveColumnMove }
}
