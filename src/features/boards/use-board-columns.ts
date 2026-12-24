"use client"

import { useState } from "react"
import { moveCard } from "@/features/cards/actions"
import { moveColumn } from "@/features/columns/actions"
import { useAction } from "@/hooks/use-action"
import { placeOfCard } from "./board-state"
import type { BoardColumnData } from "./queries"

/**
 * The board's columns with moves shown immediately. The server's version takes over again once all
 * moves are saved, so an earlier save finishing doesn't briefly undo a later one.
 */
export function useBoardColumns(serverColumns: BoardColumnData[]) {
  const [columns, setColumns] = useState(serverColumns)
  const [syncedWith, setSyncedWith] = useState(serverColumns)
  const cardMove = useAction(moveCard)
  const columnMove = useAction(moveColumn)

  const isSaving = cardMove.isPending || columnMove.isPending
  if (!isSaving && syncedWith !== serverColumns) {
    setSyncedWith(serverColumns)
    setColumns(serverColumns)
  }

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
