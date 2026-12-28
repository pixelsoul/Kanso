import { and, asc, eq, inArray, sql } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { boardColumn, card, cardLabel, project } from "@/db/schema"
import { record } from "@/features/activity/record"
import { deleteWithFiles } from "@/features/attachments/service"
import { noticesOf } from "@/features/notifications/card-notice"
import { notifyAboutCard } from "@/features/notifications/notify"
import {
  requireAssigneeInProject,
  requireCard,
  requireColumn,
  requireLabelsInProject,
} from "@/features/projects/access"
import { defaultAssignee } from "@/features/server-settings/default-assignee"
import { NotFoundError } from "@/lib/errors"
import { positionAtEnd, positionAtStart, positionBefore } from "@/lib/position"
import { cardChanges } from "./card-changes"
import type {
  createCardSchema,
  deleteCardSchema,
  markCardsSeenSchema,
  moveCardSchema,
  updateCardSchema,
} from "./schemas"

/** Locks the column, so two people dropping cards into it at once can't get the same position. */
async function lockSiblings(tx: Transaction, columnId: string) {
  await tx
    .select({ id: boardColumn.id })
    .from(boardColumn)
    .where(eq(boardColumn.id, columnId))
    .for("update")
  return tx
    .select({ id: card.id, position: card.position })
    .from(card)
    .where(eq(card.columnId, columnId))
    .orderBy(asc(card.position))
}

async function takeCardNumber(tx: Transaction, projectId: string) {
  const [updated] = await tx
    .update(project)
    .set({ nextCardNumber: sql`${project.nextCardNumber} + 1` })
    .where(eq(project.id, projectId))
    .returning({ next: project.nextCardNumber })
  return updated.next - 1
}

/** People already know about the cards they assign to themselves. */
const isNewToAssignee = (userId: string, assigneeId: string | null | undefined) =>
  Boolean(assigneeId) && assigneeId !== userId

/** Leaving out the assignee lets the server's settings decide. Null is a choice for nobody. */
export async function createCard(
  userId: string,
  { labelIds = [], place: end, ...input }: z.output<typeof createCardSchema>,
) {
  const column = await requireColumn(userId, input.columnId)
  const { projectId, isDone } = column
  const assigneeId =
    input.assigneeId === undefined ? await defaultAssignee(userId) : input.assigneeId
  if (assigneeId) await requireAssigneeInProject(projectId, assigneeId)
  const labels = await requireLabelsInProject(projectId, labelIds)
  return db.transaction(async (tx) => {
    const siblings = await lockSiblings(tx, input.columnId)
    const position = end === "top" ? positionAtStart(siblings) : positionAtEnd(siblings)
    const number = await takeCardNumber(tx, projectId)
    const [created] = await tx
      .insert(card)
      .values({
        ...input,
        assigneeId,
        projectId,
        number,
        position,
        createdById: userId,
        doneAt: isDone ? new Date() : null,
        isNewToAssignee: isNewToAssignee(userId, assigneeId),
      })
      .returning({ id: card.id })
    if (labels.length > 0) {
      await tx
        .insert(cardLabel)
        .values(labels.map(({ id }) => ({ cardId: created.id, labelId: id })))
    }
    const place = {
      ...column.place,
      cardId: created.id,
      cardNumber: number,
      cardTitle: input.title,
    }
    await record(tx, userId, place, { type: "card.created", column: column.name })
    if (assigneeId) await notifyAboutCard(tx, userId, created.id, { kind: "assigned" })
    return created
  })
}

export async function updateCard(
  userId: string,
  { cardId, ...changes }: z.output<typeof updateCardSchema>,
) {
  const { projectId, place } = await requireCard(userId, cardId)
  if (changes.assigneeId) await requireAssigneeInProject(projectId, changes.assigneeId)
  const isAssigning = changes.assigneeId !== undefined
  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(card).where(eq(card.id, cardId)).for("update")
    if (!before) throw new NotFoundError("Card")
    await tx
      .update(card)
      .set({
        ...changes,
        ...(isAssigning && { isNewToAssignee: isNewToAssignee(userId, changes.assigneeId) }),
      })
      .where(eq(card.id, cardId))
    const events = await cardChanges(tx, before, changes)
    await record(tx, userId, place, ...events)
    await notifyAboutCard(tx, userId, cardId, ...noticesOf(events))
  })
}

export async function moveCard(
  userId: string,
  { cardId, columnId, beforeCardId }: z.output<typeof moveCardSchema>,
) {
  const [current, target] = await Promise.all([
    requireCard(userId, cardId),
    requireColumn(userId, columnId),
  ])
  if (current.boardId !== target.boardId) throw new NotFoundError("Column")

  // Moving between columns for done cards doesn't finish a card again.
  const doneAt = current.isDone ? current.doneAt : new Date()

  await db.transaction(async (tx) => {
    const position = positionBefore(await lockSiblings(tx, columnId), cardId, beforeCardId)
    await tx
      .update(card)
      .set({ columnId, position, doneAt: target.isDone ? doneAt : null })
      .where(eq(card.id, cardId))
    // Only the order within a column is nothing to tell about.
    if (current.columnId === columnId) return
    await record(tx, userId, current.place, {
      type: "card.moved",
      from: current.columnName,
      to: target.name,
    })
    const isFinished = target.isDone && !current.isDone
    await notifyAboutCard(tx, userId, cardId, {
      kind: isFinished ? "finished" : "moved",
      column: target.name,
    })
  })
}

/** Needs no access check: it only ever touches cards that are assigned to the user. */
export async function markCardsSeen(
  userId: string,
  { cardIds }: z.output<typeof markCardsSeenSchema>,
) {
  await db
    .update(card)
    // Looking at a card doesn't change it, so it keeps its time.
    .set({ isNewToAssignee: false, updatedAt: sql`${card.updatedAt}` })
    .where(and(eq(card.assigneeId, userId), inArray(card.id, cardIds)))
}

export async function deleteCard(userId: string, { cardId }: z.output<typeof deleteCardSchema>) {
  const { place, columnName } = await requireCard(userId, cardId)
  await deleteWithFiles(eq(card.id, cardId), async (tx) => {
    await tx.delete(card).where(eq(card.id, cardId))
    await record(tx, userId, place, { type: "card.deleted", column: columnName })
  })
}
