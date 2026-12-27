"use client"

import { useMemo, useState, type ReactNode } from "react"
import { CardDialog } from "@/features/cards/components/card-dialog"
import { EMPTY_FILTER, isFiltering, matchesFilter } from "../card-filter"
import type { BoardData } from "../queries"
import { useBoardDrag } from "../use-board-drag"
import { useOpenCard } from "../use-open-card"
import { BoardCanvas } from "./board-canvas"
import { BoardContextProvider } from "./board-context"
import { BoardToolbar } from "./board-toolbar"

type BoardViewProps = {
  board: BoardData
  defaultAssigneeId: string | null
  maxFileBytes: number
  /** Shown in one row with the filters. */
  title: ReactNode
}

export function BoardView({ board, defaultAssigneeId, maxFileBytes, title }: BoardViewProps) {
  const { project } = board
  const [filter, setFilter] = useState(EMPTY_FILTER)
  const { columns, dragging, dndHandlers } = useBoardDrag(board.columns)
  const { openCardId, openCard, closeCard } = useOpenCard()

  const visibleColumns = useMemo(() => {
    if (!isFiltering(filter)) return columns
    return columns.map((column) => ({
      ...column,
      cards: column.cards.filter((card) => matchesFilter(card, filter, project.key)),
    }))
  }, [columns, filter, project.key])

  const context = useMemo(
    () => ({
      projectId: project.id,
      projectKey: project.key,
      labels: project.labels,
      members: project.members.map((member) => member.user),
      columns: board.columns.map(({ id, name, isDone }) => ({ id, name, isDone })),
      showDescriptions: board.showDescriptions,
      defaultAssigneeId,
      maxFileBytes,
    }),
    [project, board.columns, board.showDescriptions, defaultAssigneeId, maxFileBytes],
  )

  const openColumn = columns.find((column) => column.cards.some((card) => card.id === openCardId))
  const openedCard = openColumn?.cards.find((card) => card.id === openCardId)

  return (
    <BoardContextProvider value={context}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-page pt-8">
        {title}
        <BoardToolbar filter={filter} onFilterChange={setFilter} />
      </div>
      <BoardCanvas
        boardId={board.id}
        columns={visibleColumns}
        dragging={dragging}
        dndHandlers={dndHandlers}
        onOpenCard={openCard}
      />
      {openColumn && openedCard && (
        <CardDialog key={openedCard.id} card={openedCard} column={openColumn} onClose={closeCard} />
      )}
    </BoardContextProvider>
  )
}
