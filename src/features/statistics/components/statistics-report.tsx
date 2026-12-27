"use client"

import type { AvatarUser } from "@/features/avatars/appearance"
import { byBoard, byColumn, byPerson, byPriority } from "../breakdown"
import { PERIODS, toBuckets, toSpans, type PeriodId } from "../period"
import type { BoardOutline, CardFact } from "../queries"
import { summarize } from "../summary"
import { hasKnownTimes, toTrend } from "../trend"
import { BoardsPanel, ColumnsPanel, PeoplePanel, PrioritiesPanel } from "./breakdown-panels"
import { FlowChart } from "./flow-chart"
import { OpenChart } from "./open-chart"
import { OverduePanel } from "./overdue-panel"
import { StatTiles } from "./stat-tiles"
import { TrendTable } from "./trend-table"

type StatisticsReportProps = {
  /** Only those of the chosen board, if there is one. */
  cards: CardFact[]
  boards: BoardOutline[]
  board: BoardOutline | undefined
  people: AvatarUser[]
  period: PeriodId
  today: string
  onBoardChange: (boardId: string) => void
}

export function StatisticsReport({
  cards,
  boards,
  board,
  people,
  period,
  today,
  onBoardChange,
}: StatisticsReportProps) {
  if (cards.length === 0) {
    return <p className="text-muted-foreground">There are no cards to count yet.</p>
  }
  const buckets = toBuckets(period, today)
  const points = toTrend(cards, buckets)
  const summary = summarize(cards, toSpans(period, buckets), today)
  const unknown = cards.filter((card) => !hasKnownTimes(card)).length

  return (
    <div className="grid grid-cols-1 gap-5">
      <StatTiles summary={summary} before={PERIODS[period].before} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <OpenChart points={points} />
        <FlowChart points={points} />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-4">
        {board ? (
          <ColumnsPanel columns={byColumn(cards, board)} />
        ) : (
          <BoardsPanel boards={byBoard(cards, boards)} onChoose={onBoardChange} />
        )}
        <PeoplePanel people={byPerson(cards, people, today)} />
        <PrioritiesPanel priorities={byPriority(cards)} />
        <OverduePanel cards={summary.overdue} people={people} />
      </div>
      <div className="grid gap-3">
        <TrendTable points={points} />
        <p className="text-sm text-muted-foreground">
          Deleted cards aren&apos;t counted.
          {unknown > 0 &&
            ` ${unknown} done ${unknown === 1 ? "card is" : "cards are"} missing from the charts, because it isn't known when they were finished.`}
        </p>
      </div>
    </div>
  )
}
