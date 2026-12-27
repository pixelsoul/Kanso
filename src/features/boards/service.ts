import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { board, boardColumn } from "@/db/schema"
import { lostCards } from "@/features/activity/lost-cards"
import { record } from "@/features/activity/record"
import { deleteWithFiles } from "@/features/attachments/service"
import { requireBoard, requireProject, requireProjectAdmin } from "@/features/projects/access"
import { initialPositions } from "@/lib/position"
import type { createBoardSchema, deleteBoardSchema, updateBoardSchema } from "./schemas"

const DEFAULT_COLUMNS = [
  { name: "To do", color: "blue", isDone: false },
  { name: "In progress", color: "amber", isDone: false },
  { name: "Done", color: "green", isDone: true },
] as const

export async function createBoard(userId: string, input: z.output<typeof createBoardSchema>) {
  await requireProject(userId, input.projectId)
  return db.transaction(async (tx) => {
    const [created] = await tx.insert(board).values(input).returning({ id: board.id })
    const positions = initialPositions(DEFAULT_COLUMNS.length)
    await tx.insert(boardColumn).values(
      DEFAULT_COLUMNS.map((column, i) => ({
        ...column,
        boardId: created.id,
        position: positions[i],
      })),
    )
    const place = { projectId: input.projectId, boardId: created.id, boardName: input.name }
    await record(tx, userId, place, { type: "board.created" })
    return created
  })
}

export async function updateBoard(
  userId: string,
  { boardId, ...changes }: z.output<typeof updateBoardSchema>,
) {
  const before = await requireBoard(userId, boardId)
  const { name, showDescriptions } = { ...before, ...changes }
  await db.transaction(async (tx) => {
    await tx.update(board).set(changes).where(eq(board.id, boardId))
    if (name !== before.name) {
      await record(tx, userId, before.place, { type: "board.renamed", from: before.name, to: name })
    }
    if (showDescriptions !== before.showDescriptions) {
      const event = { type: "board.descriptions", isShown: showDescriptions } as const
      await record(tx, userId, before.place, event)
    }
  })
}

export async function deleteBoard(userId: string, { boardId }: z.output<typeof deleteBoardSchema>) {
  const { projectId, place } = await requireBoard(userId, boardId)
  await requireProjectAdmin(userId, projectId)
  const isOnBoard = eq(boardColumn.boardId, boardId)
  await deleteWithFiles(isOnBoard, async (tx) => {
    const cards = await lostCards(tx, isOnBoard)
    await tx.delete(board).where(eq(board.id, boardId))
    await record(tx, userId, place, { type: "board.deleted", cards })
  })
}
