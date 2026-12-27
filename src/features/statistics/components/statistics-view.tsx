"use client"

import type { AvatarUser } from "@/features/avatars/appearance"
import { useToday } from "@/hooks/use-today"
import type { BoardOutline, CardFact } from "../queries"
import { useStatisticsFilter } from "../use-statistics-filter"
import { StatisticsFilters } from "./statistics-filters"
import { StatisticsReport } from "./statistics-report"

type StatisticsViewProps = { cards: CardFact[]; boards: BoardOutline[]; people: AvatarUser[] }

export function StatisticsView({ cards, boards, people }: StatisticsViewProps) {
  const today = useToday()
  const { boardId, period, setBoard, setPeriod } = useStatisticsFilter()
  // It may be gone, or from another project.
  const board = boards.find((board) => board.id === boardId)

  return (
    <div className="grid grid-cols-1 gap-8">
      <StatisticsFilters
        boards={boards}
        boardId={board?.id}
        period={period}
        onBoardChange={setBoard}
        onPeriodChange={setPeriod}
      />
      {/* Everything depends on the date, which only the browser knows. */}
      {today && (
        <StatisticsReport
          cards={board ? cards.filter((card) => card.boardId === board.id) : cards}
          boards={boards}
          board={board}
          people={people}
          period={period}
          today={today}
          onBoardChange={setBoard}
        />
      )}
    </div>
  )
}
