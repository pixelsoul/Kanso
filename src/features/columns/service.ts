import { and, asc, eq, isNull } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { board, boardColumn, card } from "@/db/schema"
import { deleteWithFiles } from "@/features/attachments/service"
import { requireBoard, requireColumn } from "@/features/projects/access"
import { positionAtEnd, positionBefore } from "@/lib/position"
import { nextColumnColor } from "./next-color"
import type {
  createColumnSchema,
  deleteColumnSchema,
  moveColumnSchema,
  updateColumnSchema,
} from "./schemas"

/** Locks the board, so two people reordering its columns at once can't get the same position. */
async function lockSiblings(tx: Transaction, boardId: string) {
  await tx.select({ id: board.id }).from(board).where(eq(board.id, boardId)).for("update")
  return tx
    .select({ id: boardColumn.id, position: boardColumn.position, color: boardColumn.color })
    .from(boardColumn)
    .where(eq(boardColumn.boardId, boardId))
    .orderBy(asc(boardColumn.position))
}

export async function createColumn(userId: string, input: z.output<typeof createColumnSchema>) {
  await requireBoard(userId, input.boardId)
  return db.transaction(async (tx) => {
    const siblings = await lockSiblings(tx, input.boardId)
    const position = positionAtEnd(siblings)
    const color = nextColumnColor(siblings.map((sibling) => sibling.color))
    const [created] = await tx
      .insert(boardColumn)
      .values({ ...input, position, color })
      .returning({ id: boardColumn.id })
    return created
  })
}

export async function updateColumn(
  userId: string,
  { columnId, ...changes }: z.output<typeof updateColumnSchema>,
) {
  const column = await requireColumn(userId, columnId)
  await db.transaction(async (tx) => {
    await tx.update(boardColumn).set(changes).where(eq(boardColumn.id, columnId))
    if (changes.isDone && !column.isDone) await finishCards(tx, columnId)
  })
}

/** Cards keep an earlier time, so unmarking a column by accident can be undone. */
async function finishCards(tx: Transaction, columnId: string) {
  await tx
    .update(card)
    .set({ doneAt: new Date() })
    .where(and(eq(card.columnId, columnId), isNull(card.doneAt)))
}

export async function moveColumn(
  userId: string,
  { columnId, beforeColumnId }: z.output<typeof moveColumnSchema>,
) {
  const { boardId } = await requireColumn(userId, columnId)
  await db.transaction(async (tx) => {
    const position = positionBefore(await lockSiblings(tx, boardId), columnId, beforeColumnId)
    await tx.update(boardColumn).set({ position }).where(eq(boardColumn.id, columnId))
  })
}

export async function deleteColumn(
  userId: string,
  { columnId }: z.output<typeof deleteColumnSchema>,
) {
  await requireColumn(userId, columnId)
  await deleteWithFiles(eq(boardColumn.id, columnId), () =>
    db.delete(boardColumn).where(eq(boardColumn.id, columnId)),
  )
}
