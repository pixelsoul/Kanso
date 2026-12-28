import { and, asc, eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { boardColumn, label, projectMember, subtask } from "@/db/schema"
import {
  addSubtask,
  checkSubtask,
  commentOnCard,
  editCard,
  labelCard,
  lockCard,
  placeCard,
  setArchived,
  type LockedCard,
} from "@/features/cards/change-card"
import { notifyAboutCard } from "@/features/notifications/notify"
import { getToday } from "@/features/server-settings/today"
import { shiftDay } from "@/lib/shift-day"
import type { Action, CARD_PLACES } from "./schemas"

/**
 * Does one step of a rule. A step that has nothing to change, or whose column, label or member is
 * gone, is skipped.
 */
export async function perform(
  tx: Transaction,
  actor: string | null,
  cardId: string,
  action: Action,
): Promise<unknown> {
  // Read again for each step, as the one before may have changed the card.
  const card = await lockCard(tx, cardId)
  switch (action.type) {
    case "move": {
      const column = await findColumn(tx, card, action.columnId)
      if (!column || (column.id === card.column.id && !action.place)) return
      return placeCard(tx, actor, card, column, whereIn(action.place))
    }
    case "reorder":
      return placeCard(tx, actor, card, card.column, whereIn(action.place))
    case "archive":
      return setArchived(tx, actor, card, true)
    case "assign":
      return assign(tx, actor, card, action.userId)
    case "assignActor":
      if (actor) await assign(tx, actor, card, actor)
      return
    case "unassign":
      return editCard(tx, actor, card, { assigneeId: null })
    case "priority":
      return editCard(tx, actor, card, { priority: action.priority })
    case "addLabel":
    case "removeLabel": {
      const found = await findLabel(tx, card, action.labelId)
      if (found) await labelCard(tx, actor, card, found, action.type === "addLabel")
      return
    }
    case "setDue":
      return editCard(tx, actor, card, { dueDate: shiftDay(await getToday(tx), action.days) })
    case "shiftDue": {
      if (!card.dueDate) return
      const days = action.direction === "later" ? action.days : -action.days
      return editCard(tx, actor, card, { dueDate: shiftDay(card.dueDate, days) })
    }
    case "clearDue":
      return editCard(tx, actor, card, { dueDate: null })
    case "addSubtasks":
      for (const title of action.titles) await addSubtask(tx, actor, card, title)
      return
    case "finishSubtasks":
      for (const open of await findOpenSubtasks(tx, cardId)) {
        await checkSubtask(tx, actor, card, open, true)
      }
      return
    case "comment":
      return commentOnCard(tx, actor, card, action.body)
    case "email":
      return notifyAboutCard(tx, null, cardId, {
        kind: "reminded",
        dueDate: card.dueDate,
        to: action.userId,
        message: action.message,
      })
    case "remind":
      // Whoever set off the rule wants the reminder as much as anyone.
      return notifyAboutCard(tx, null, cardId, { kind: "reminded", dueDate: card.dueDate })
  }
}

const whereIn = (place?: (typeof CARD_PLACES)[number]) =>
  place === "top" ? place : { before: null }

const findOpenSubtasks = (tx: Transaction, cardId: string) =>
  tx
    .select({ id: subtask.id, title: subtask.title })
    .from(subtask)
    .where(and(eq(subtask.cardId, cardId), eq(subtask.isDone, false)))
    .orderBy(asc(subtask.createdAt))

async function assign(tx: Transaction, actor: string | null, card: LockedCard, userId: string) {
  // Someone who has the card already shouldn't see it as new again.
  if (card.assigneeId === userId) return
  const [member] = await tx
    .select({ id: projectMember.userId })
    .from(projectMember)
    .where(and(eq(projectMember.projectId, card.projectId), eq(projectMember.userId, userId)))
  if (member) await editCard(tx, actor, card, { assigneeId: userId })
}

async function findColumn(tx: Transaction, card: LockedCard, columnId: string) {
  const [found] = await tx
    .select()
    .from(boardColumn)
    .where(and(eq(boardColumn.id, columnId), eq(boardColumn.boardId, card.column.boardId)))
  return found
}

async function findLabel(tx: Transaction, card: LockedCard, labelId: string) {
  const [found] = await tx
    .select({ id: label.id, name: label.name })
    .from(label)
    .where(and(eq(label.id, labelId), eq(label.projectId, card.projectId)))
  return found
}
