"use client"

import { FilterSelect } from "@/components/shared/filter-select"
import { DEFAULT_PERIOD, PERIODS, type PeriodId } from "../period"

const OTHER_PERIODS = Object.entries(PERIODS)
  .filter(([id]) => id !== DEFAULT_PERIOD)
  .map(([id, { label }]) => ({ id, name: label }))

type StatisticsFiltersProps = {
  boards: { id: string; name: string }[]
  boardId: string | undefined
  period: PeriodId
  onBoardChange: (boardId: string | undefined) => void
  onPeriodChange: (period: string | undefined) => void
}

export function StatisticsFilters({
  boards,
  boardId,
  period,
  onBoardChange,
  onPeriodChange,
}: StatisticsFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <FilterSelect
        label="Period"
        everything={PERIODS[DEFAULT_PERIOD].label}
        options={OTHER_PERIODS}
        value={period === DEFAULT_PERIOD ? undefined : period}
        onChange={onPeriodChange}
      />
      <FilterSelect
        label="Board"
        everything="All boards"
        options={boards}
        value={boardId}
        onChange={onBoardChange}
      />
    </div>
  )
}
