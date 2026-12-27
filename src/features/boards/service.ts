import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { board, boardColumn } from "@/db/schema"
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
    return created
  })
}

export async function updateBoard(
  userId: string,
  { boardId, ...changes }: z.output<typeof updateBoardSchema>,
) {
  await requireBoard(userId, boardId)
  await db.update(board).set(changes).where(eq(board.id, boardId))
}

export async function deleteBoard(userId: string, { boardId }: z.output<typeof deleteBoardSchema>) {
  const { projectId } = await requireBoard(userId, boardId)
  await requireProjectAdmin(userId, projectId)
  await deleteWithFiles(eq(boardColumn.boardId, boardId), () =>
    db.delete(board).where(eq(board.id, boardId)),
  )
}
