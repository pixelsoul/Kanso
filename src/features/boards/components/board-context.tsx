"use client"

import { createContext, useContext } from "react"
import type { AvatarUser } from "@/features/avatars/appearance"
import type { BoardColumnData, LabelData } from "../queries"

export type ColumnSummary = Pick<BoardColumnData, "id" | "name" | "color" | "isDone">

export type BoardContextValue = {
  boardId: string
  projectId: string
  projectKey: string
  labels: LabelData[]
  members: AvatarUser[]
  columns: ColumnSummary[]
  showDescriptions: boolean
  /** Who new cards are for, until the person creating one says otherwise. */
  defaultAssigneeId: string | null
  /** How large one attachment can be on this server. */
  maxFileBytes: number
}

const BoardContext = createContext<BoardContextValue | null>(null)

export const BoardContextProvider = BoardContext.Provider

/** What every card needs to know about its board, without passing it through each component. */
export function useBoard() {
  const value = useContext(BoardContext)
  if (!value) throw new Error("useBoard must be used inside a board")
  return value
}
