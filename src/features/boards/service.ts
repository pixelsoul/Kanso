import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { board, boardColumn } from "@/db/schema"
import { lostCards } from "@/features/activity/lost-cards"
import { record } from "@/features/activity/record"
import { deleteWithFiles } from "@/features/attachments/service"
import { addLabels } from "@/features/labels/add-labels"
import { requireBoard, requireProject, requireProjectAdmin } from "@/features/projects/access"
import { DEFAULT_TEMPLATE } from "@/features/templates/built-in"
import { getSetup } from "@/features/templates/queries"
import { initialPositions } from "@/lib/position"
import type { createBoardSchema, deleteBoardSchema, updateBoardSchema } from "./schemas"

export async function createBoard(
  userId: string,
  { projectId, name, templateId = DEFAULT_TEMPLATE }: z.output<typeof createBoardSchema>,
) {
  await requireProject(userId, projectId)
  const { showDescriptions, columns, labels } = await getSetup(userId, templateId)
  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(board)
      .values({ projectId, name, showDescriptions })
      .returning({ id: board.id })
    const positions = initialPositions(columns.length)
    await tx
      .insert(boardColumn)
      .values(
        columns.map((column, i) => ({ ...column, boardId: created.id, position: positions[i] })),
      )
    const place = { projectId, boardId: created.id, boardName: name }
    await record(tx, userId, place, { type: "board.created" })
    const newLabels = await addLabels(tx, projectId, labels)
    const events = newLabels.map((name) => ({ type: "label.created", name }) as const)
    await record(tx, userId, { projectId }, ...events)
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
