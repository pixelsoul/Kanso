import { and, eq, inArray, sql } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { card, cardLabel, project } from "@/db/schema"
import { record } from "@/features/activity/record"
import { deleteWithFiles } from "@/features/attachments/service"
import {
  happeningsOfEdit,
  happeningsOfMove,
  happeningsOfNewCard,
} from "@/features/automations/happenings"
import { runAutomations } from "@/features/automations/run"
import { notifyAboutCard } from "@/features/notifications/notify"
import {
  requireAssigneeInProject,
  requireCard,
  requireColumn,
  requireLabelsInProject,
} from "@/features/projects/access"
import { defaultAssignee } from "@/features/server-settings/default-assignee"
import { AppError, NotFoundError } from "@/lib/errors"
import { positionAtEnd, positionAtStart } from "@/lib/position"
import { editCard, isNewToAssignee, lockCard, lockSiblings, placeCard } from "./change-card"
import type {
  createCardSchema,
  deleteCardSchema,
  markCardsSeenSchema,
  moveCardSchema,
  updateCardSchema,
} from "./schemas"

async function takeCardNumber(tx: Transaction, projectId: string) {
  const [updated] = await tx
    .update(project)
    .set({ nextCardNumber: sql`${project.nextCardNumber} + 1` })
    .where(eq(project.id, projectId))
    .returning({ next: project.nextCardNumber })
  return updated.next - 1
}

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
    await runAutomations(tx, userId, created.id, happeningsOfNewCard(column, labels))
    return created
  })
}

export async function updateCard(
  userId: string,
  { cardId, ...changes }: z.output<typeof updateCardSchema>,
) {
  const { projectId } = await requireCard(userId, cardId)
  if (changes.assigneeId) await requireAssigneeInProject(projectId, changes.assigneeId)
  await db.transaction(async (tx) => {
    const events = await editCard(tx, userId, await lockCard(tx, cardId), changes)
    await runAutomations(tx, userId, cardId, happeningsOfEdit(events))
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

  await db.transaction(async (tx) => {
    const before = await lockCard(tx, cardId)
    if (before.archivedAt) throw new AppError("This card is archived. Restore it first.")
    await placeCard(tx, userId, before, target, { before: beforeCardId })
    await runAutomations(tx, userId, cardId, happeningsOfMove(before.column, target))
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
