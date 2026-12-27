"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { DEFAULT_PERIOD, isPeriodId } from "./period"
import { BOARD_PARAM, PERIOD_PARAM } from "./statistics-path"

/**
 * Which board and period to show. They are in the address, so a view can be linked to. The page
 * already has all the data, so the address changes without asking the server.
 */
export function useStatisticsFilter() {
  const pathname = usePathname()
  const params = useSearchParams()
  const period = params.get(PERIOD_PARAM)

  function set(name: string, value: string | undefined) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    window.history.replaceState(null, "", next.size > 0 ? `${pathname}?${next}` : pathname)
  }

  return {
    boardId: params.get(BOARD_PARAM) ?? undefined,
    period: period && isPeriodId(period) ? period : DEFAULT_PERIOD,
    setBoard: (boardId: string | undefined) => set(BOARD_PARAM, boardId),
    setPeriod: (id: string | undefined) => set(PERIOD_PARAM, id),
  }
}
