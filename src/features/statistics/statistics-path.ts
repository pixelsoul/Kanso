export const BOARD_PARAM = "board"
export const PERIOD_PARAM = "period"

export const statisticsPath = (projectId: string, boardId?: string) =>
  `/projects/${projectId}/statistics${boardId ? `?${BOARD_PARAM}=${boardId}` : ""}`
