import { and, between, eq, notExists, sql } from "drizzle-orm"
import { db } from "@/db"
import { automation, automationRun, boardColumn, card } from "@/db/schema"
import { lockCard } from "@/features/cards/change-card"
import { getToday } from "@/features/server-settings/today"
import { NotFoundError } from "@/lib/errors"
import { shiftDay } from "@/lib/shift-day"
import { runRule } from "./run"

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
    for (const { id } of await findDueCards(rule, today)) await runOnce(rule, id)
  }
}

function findDueCards({ id, boardId, trigger, activeFrom }: StoredRule, today: string) {
  const days = trigger.type === "due" ? trigger.daysBefore : 0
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
async function runOnce(rule: StoredRule, cardId: string) {
  try {
    await db.transaction(async (tx) => {
      const { dueDate } = await lockCard(tx, cardId)
      if (!dueDate) return
      const [isFirst] = await tx
        .insert(automationRun)
        .values({ automationId: rule.id, cardId, dueDate })
        .onConflictDoNothing()
        .returning()
      if (isFirst) await runRule(tx, null, cardId, rule)
    })
  } catch (error) {
    // Deleted in the meantime.
    if (!(error instanceof NotFoundError)) throw error
  }
}
