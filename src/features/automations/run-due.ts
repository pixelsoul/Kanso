import { and, between, eq, notExists, sql } from "drizzle-orm"
import { db, type Transaction } from "@/db"
import { automation, automationRun, boardColumn, card } from "@/db/schema"
import { lockCard } from "@/features/cards/change-card"
import { getToday } from "@/features/server-settings/today"
import { NotFoundError } from "@/lib/errors"
import { shiftDay } from "@/lib/shift-day"
import type { Trigger } from "./schemas"
import { runRule, whoseConditionsAreMet } from "./run"

/** How far to look back, for when the server was off or a card got an earlier date. */
const DAYS_BACK = 7

type StoredRule = typeof automation.$inferSelect

/** Runs the rules about due dates for the open cards whose day has come. */
export async function runDueAutomations() {
  const today = await getToday()
  const rules = await db
    .select()
    .from(automation)
    .where(and(automation.isOn, sql`${automation.trigger}->>'type' = 'due'`))
  for (const rule of rules) {
    for (const { id } of await findDueCards(rule, today)) await runOnce(rule, id, today)
  }
}

const daysBefore = (trigger: Trigger) => (trigger.type === "due" ? trigger.daysBefore : 0)

function findDueCards({ id, boardId, trigger, activeFrom }: StoredRule, today: string) {
  const days = daysBefore(trigger)
  const from = [shiftDay(today, -DAYS_BACK), activeFrom].sort()[1]
  const ranAlready = db
    .select({ id: automationRun.cardId })
    .from(automationRun)
    .where(
      and(
        eq(automationRun.automationId, id),
        eq(automationRun.cardId, card.id),
        eq(automationRun.dueDate, card.dueDate),
      ),
    )
  return db
    .select({ id: card.id })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .where(
      and(
        eq(boardColumn.boardId, boardId),
        eq(boardColumn.isDone, false),
        between(card.dueDate, shiftDay(from, days), shiftDay(today, days)),
        notExists(ranAlready),
      ),
    )
}

/** Remembers it first, so another server or the next round leaves this card alone. */
async function runOnce(rule: StoredRule, cardId: string, today: string) {
  try {
    await db.transaction(async (tx) => {
      const latest = shiftDay(today, daysBefore(rule.trigger))
      if (!(await remember(tx, rule.id, cardId, latest))) return
      const [ready] = await whoseConditionsAreMet(tx, null, cardId, [rule])
      if (!ready) return
      await runRule(tx, null, cardId, ready)
      // It may have moved the due date to another day that came already, and must not go on.
      await remember(tx, rule.id, cardId, latest)
    })
  } catch (error) {
    // Deleted in the meantime.
    if (!(error instanceof NotFoundError)) throw error
  }
}

/** Whether the rule did not run yet for the due date the card has, if that is no later than this. */
async function remember(tx: Transaction, automationId: string, cardId: string, latest: string) {
  const { dueDate } = await lockCard(tx, cardId)
  if (!dueDate || dueDate > latest) return false
  const added = await tx
    .insert(automationRun)
    .values({ automationId, cardId, dueDate })
    .onConflictDoNothing()
    .returning()
  return added.length > 0
}
