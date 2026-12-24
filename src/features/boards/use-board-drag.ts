"use client"

import { useState } from "react"
import {
  KeyboardCode,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { findColumnOfCard, moveCardOver, moveColumnOver, placeOfCard } from "./board-state"
import type { DragData } from "./collision"
import type { BoardColumnData } from "./queries"
import { useBoardColumns } from "./use-board-columns"

type Dragging = { id: string; type: DragData["type"]; before: BoardColumnData[] }

/** Whether the dragged item's middle is below the middle of what it is over. */
function isBelow({ active, over }: DragOverEvent) {
  const dragged = active.rect.current.translated
  if (!dragged || !over) return false
  return dragged.top + dragged.height / 2 > over.rect.top + over.rect.height / 2
}

export function useBoardDrag(serverColumns: BoardColumnData[]) {
  const { columns, setColumns, saveCardMove, saveColumnMove } = useBoardColumns(serverColumns)
  const [dragging, setDragging] = useState<Dragging | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A short hold, so that swiping still scrolls the board on phones.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      // Enter opens a card, so only Space picks it up.
      keyboardCodes: {
        start: [KeyboardCode.Space],
        cancel: [KeyboardCode.Esc],
        end: [KeyboardCode.Space, KeyboardCode.Enter],
      },
    }),
  )

  function onDragStart({ active }: DragStartEvent) {
    const { type } = active.data.current as DragData
    setDragging({ id: String(active.id), type, before: columns })
  }

  /** Moves a card into another column while dragging; order within a column settles on drop. */
  function onDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over || dragging?.type !== "card") return
    const cardId = String(active.id)
    const overId = String(over.id)
    const insertAfter = isBelow(event)
    setColumns((current) => {
      const source = findColumnOfCard(current, cardId)
      const target = findColumnOfCard(current, overId)
      const isSameColumn = source?.id === (target?.id ?? overId)
      return isSameColumn ? current : moveCardOver(current, cardId, overId, insertAfter)
    })
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    setDragging(null)
    if (!dragging) return
    if (!over) return setColumns(dragging.before)
    const id = String(active.id)
    const overId = String(over.id)

    if (dragging.type === "column") {
      const moved = moveColumnOver(columns, id, overId)
      if (moved === columns) return
      setColumns(moved)
      saveColumnMove(moved, id)
      return
    }

    const moved = moveCardOver(columns, id, overId, false)
    setColumns(moved)
    const before = placeOfCard(dragging.before, id)
    const after = placeOfCard(moved, id)
    const hasMoved =
      before?.columnId !== after?.columnId || before?.beforeCardId !== after?.beforeCardId
    if (hasMoved) saveCardMove(moved, id)
  }

  function onDragCancel() {
    if (dragging) setColumns(dragging.before)
    setDragging(null)
  }

  return {
    columns,
    dragging,
    dndHandlers: { sensors, onDragStart, onDragOver, onDragEnd, onDragCancel },
  }
}
