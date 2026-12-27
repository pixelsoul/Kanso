import { and, asc, eq, isNull } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { board, boardColumn, card } from "@/db/schema"
import type { ActivityEvent } from "@/features/activity/events"
import { lostCards } from "@/features/activity/lost-cards"
import { record } from "@/features/activity/record"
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
  const { place } = await requireBoard(userId, input.boardId)
  return db.transaction(async (tx) => {
    const siblings = await lockSiblings(tx, input.boardId)
    const position = positionAtEnd(siblings)
    const color = nextColumnColor(siblings.map((sibling) => sibling.color))
    const [created] = await tx
      .insert(boardColumn)
      .values({ ...input, position, color })
      .returning({ id: boardColumn.id })
    await record(tx, userId, place, { type: "column.created", name: input.name })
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
    await record(tx, userId, column.place, ...columnChanges(column, changes))
  })
}

type Fields = Pick<typeof boardColumn.$inferSelect, "name" | "color" | "isDone">

function columnChanges(before: Fields, changes: Partial<Fields>): ActivityEvent[] {
  const { name, color, isDone } = { ...before, ...changes }
  const events: ActivityEvent[] = []
  if (name !== before.name) events.push({ type: "column.renamed", from: before.name, to: name })
  if (color !== before.color) events.push({ type: "column.recolored", name })
  if (isDone !== before.isDone) events.push({ type: "column.done", name, isDone })
  return events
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
  const { boardId, name, place } = await requireColumn(userId, columnId)
  await db.transaction(async (tx) => {
    const position = positionBefore(await lockSiblings(tx, boardId), columnId, beforeColumnId)
    await tx.update(boardColumn).set({ position }).where(eq(boardColumn.id, columnId))
    await record(tx, userId, place, { type: "column.moved", name })
  })
}

export async function deleteColumn(
  userId: string,
  { columnId }: z.output<typeof deleteColumnSchema>,
) {
  const { name, place } = await requireColumn(userId, columnId)
  const isColumn = eq(boardColumn.id, columnId)
  await deleteWithFiles(isColumn, async (tx) => {
    const cards = await lostCards(tx, isColumn)
    await tx.delete(boardColumn).where(isColumn)
    await record(tx, userId, place, { type: "column.deleted", name, cards })
  })
}
