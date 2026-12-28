import { and, asc, eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { board, boardColumn, card, cardLabel, comment, subtask } from "@/db/schema"
import { record } from "@/features/activity/record"
import { currentVia, isAutomatic } from "@/features/activity/via"
import { noticesOf } from "@/features/notifications/card-notice"
import { notifyAboutCard } from "@/features/notifications/notify"
import { NotFoundError } from "@/lib/errors"
import { positionAtStart, positionBefore } from "@/lib/position"
import { cardChanges } from "./card-changes"

/**
 * The changes themselves, for people and for automations. Each tells the activity and the people
 * concerned. Check access first: these do not. Without an actor, nobody in particular did it.
 */
type Actor = string | null

export type LockedCard = Awaited<ReturnType<typeof lockCard>>

/** The card as it is now. Nobody else can change it until the transaction ends. */
export async function lockCard(tx: Transaction, cardId: string) {
  const [found] = await tx
    .select({ fields: card, column: boardColumn, boardName: board.name })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .where(eq(card.id, cardId))
    .for("update", { of: card })
  if (!found) throw new NotFoundError("Card")
  const { fields, column, boardName } = found
  const { projectId, number, title } = fields
  return {
    ...fields,
    column,
    place: {
      projectId,
      boardId: column.boardId,
      boardName,
      cardId,
      cardNumber: number,
      cardTitle: title,
    },
  }
}

/** Locks the column, so two people dropping cards into it at once can't get the same position. */
export async function lockSiblings(tx: Transaction, columnId: string) {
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

/** People already know about the cards they assign to themselves. */
export const isNewToAssignee = (actor: Actor, assigneeId: string | null | undefined) =>
  Boolean(assigneeId) && assigneeId !== actor

type Fields = Pick<
  typeof card.$inferInsert,
  "title" | "description" | "priority" | "dueDate" | "assigneeId"
>

/** Returns what changed. */
export async function editCard(
  tx: Transaction,
  actor: Actor,
  before: LockedCard,
  changes: Partial<Fields>,
) {
  const isAssigning = changes.assigneeId !== undefined
  await tx
    .update(card)
    .set({
      ...changes,
      ...(isAssigning && { isNewToAssignee: isNewToAssignee(actor, changes.assigneeId) }),
    })
    .where(eq(card.id, before.id))
  const events = await cardChanges(tx, before, changes)
  await record(tx, actor, before.place, ...events)
  await notifyAboutCard(tx, actor, before.id, ...noticesOf(events))
  return events
}

type Column = Pick<typeof boardColumn.$inferSelect, "id" | "name" | "isDone">

/** Before another card, or at the bottom if that is null or gone. */
type Where = "top" | { before: string | null }

export async function placeCard(
  tx: Transaction,
  actor: Actor,
  { id, column: from, doneAt, place }: LockedCard,
  to: Column,
  where: Where,
) {
  const siblings = (await lockSiblings(tx, to.id)).filter((sibling) => sibling.id !== id)
  const position =
    where === "top" ? positionAtStart(siblings) : positionBefore(siblings, id, where.before)
  // Moving between columns for done cards doesn't finish a card again.
  const finishedAt = from.isDone ? doneAt : new Date()
  await tx
    .update(card)
    .set({ columnId: to.id, position, doneAt: to.isDone ? finishedAt : null })
    .where(eq(card.id, id))
  // Only the order within a column is nothing to tell about.
  if (from.id === to.id) return
  await record(tx, actor, place, { type: "card.moved", from: from.name, to: to.name })
  const kind = to.isDone && !from.isDone ? "finished" : "moved"
  await notifyAboutCard(tx, actor, id, { kind, column: to.name })
}

/** A restored card is back in the column and place it had. */
export async function setArchived(
  tx: Transaction,
  actor: Actor,
  { id, archivedAt, place }: LockedCard,
  isArchived: boolean,
) {
  if ((archivedAt !== null) === isArchived) return
  const now = new Date()
  await tx
    .update(card)
    .set(isArchived ? { archivedAt: now } : { archivedAt: null, restoredAt: now })
    .where(eq(card.id, id))
  await record(tx, actor, place, { type: isArchived ? "card.archived" : "card.restored" })
}

/** Returns whether this changed anything. */
export async function labelCard(
  tx: Transaction,
  actor: Actor,
  { id: cardId, place }: Pick<LockedCard, "id" | "place">,
  label: { id: string; name: string },
  attached: boolean,
) {
  const row = { cardId, labelId: label.id }
  const changed = attached
    ? await tx.insert(cardLabel).values(row).onConflictDoNothing().returning()
    : await tx
        .delete(cardLabel)
        .where(and(eq(cardLabel.cardId, cardId), eq(cardLabel.labelId, label.id)))
        .returning()
  if (changed.length === 0) return false
  const type = attached ? "card.labeled" : "card.unlabeled"
  await record(tx, actor, place, { type, name: label.name })
  return true
}

export async function addSubtask(
  tx: Transaction,
  actor: Actor,
  { id: cardId, place }: Pick<LockedCard, "id" | "place">,
  title: string,
) {
  await tx.insert(subtask).values({ cardId, title })
  await record(tx, actor, place, { type: "subtask.created", name: title })
}

/** Returns whether that finished the last open subtask of the card, which must be locked. */
export async function checkSubtask(
  tx: Transaction,
  actor: Actor,
  { id: cardId, place }: Pick<LockedCard, "id" | "place">,
  { id, title }: { id: string; title: string },
  isDone: boolean,
) {
  const changed = await tx
    .update(subtask)
    .set({ isDone })
    .where(and(eq(subtask.id, id), eq(subtask.isDone, !isDone)))
    .returning({ id: subtask.id })
  if (changed.length === 0) return false
  await record(tx, actor, place, { type: "subtask.done", name: title, isDone })
  const isOpen = and(eq(subtask.cardId, cardId), eq(subtask.isDone, false))
  return isDone && (await tx.$count(subtask, isOpen)) === 0
}

export async function commentOnCard(
  tx: Transaction,
  actor: Actor,
  { id: cardId, place }: Pick<LockedCard, "id" | "place">,
  body: string,
) {
  const author = isAutomatic() ? { isAutomatic: true } : { authorId: actor, via: currentVia() }
  await tx.insert(comment).values({ cardId, body, ...author })
  await record(tx, actor, place, { type: "comment.created" })
  await notifyAboutCard(tx, actor, cardId, { kind: "commented", body })
}
