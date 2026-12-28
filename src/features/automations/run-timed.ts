import { and, eq, gte, inArray, isNull, lte, notExists, sql, type SQL } from "drizzle-orm"
import { db, type Transaction } from "@/db"
import { automation, automationRun, boardColumn, card } from "@/db/schema"
import { lockCard } from "@/features/cards/change-card"
import { getServerSettings } from "@/features/server-settings/queries"
import { getToday } from "@/features/server-settings/today"
import { NotFoundError } from "@/lib/errors"
import { shiftDay } from "@/lib/shift-day"
import { runRule, whoseConditionsAreMet } from "./run"
import { TIMED, type TimedTrigger } from "./timed"

/** How far to look back for due dates, for when the server was off or a card got an earlier one. */
const DAYS_BACK = 7

type StoredRule = typeof automation.$inferSelect
type Now = { today: string; timeZone: string }

/** Which cards a rule is for: those whose day is between these. */
type Schedule = { day: SQL<string>; earliest?: string; latest: string; isDone: boolean }

/** Runs the rules about time for the cards whose day has come. */
export async function runTimedAutomations() {
  const [today, { timeZone }] = [await getToday(), await getServerSettings()]
  const rules = await db
    .select()
    .from(automation)
    .where(and(automation.isOn, inArray(sql`${automation.trigger}->>'type'`, [...TIMED])))
  for (const rule of rules) {
    const schedule = scheduleOf(rule.trigger as TimedTrigger, rule.activeFrom, { today, timeZone })
    for (const { id } of await findCards(rule, schedule)) await runOnce(rule, id, schedule)
  }
}

function scheduleOf(trigger: TimedTrigger, activeFrom: string, { today, timeZone }: Now): Schedule {
  switch (trigger.type) {
    case "due": {
      const from = [shiftDay(today, -DAYS_BACK), activeFrom].sort()[1]
      return {
        day: sql`${card.dueDate}`,
        earliest: shiftDay(from, trigger.daysBefore),
        latest: shiftDay(today, trigger.daysBefore),
        isDone: false,
      }
    }
    case "finishedFor": {
      // Coming back from the archive starts it over. Without a time, it was no later than this.
      const since = sql`greatest(coalesce(${card.doneAt}, ${card.updatedAt}), ${card.restoredAt})`
      return {
        day: sql`(${since} at time zone ${timeZone})::date`,
        // Also for cards from before the rule, as they are what needs tidying up most.
        latest: shiftDay(today, -trigger.days),
        isDone: true,
      }
    }
  }
}

function findCards({ id, boardId }: StoredRule, { day, earliest, latest, isDone }: Schedule) {
  const ranAlready = db
    .select({ id: automationRun.cardId })
    .from(automationRun)
    .where(
      and(
        eq(automationRun.automationId, id),
        eq(automationRun.cardId, card.id),
        eq(automationRun.dueDate, day),
      ),
    )
  return db
    .select({ id: card.id })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .where(
      and(
        eq(boardColumn.boardId, boardId),
        eq(boardColumn.isDone, isDone),
        isNull(card.archivedAt),
        earliest ? gte(day, earliest) : undefined,
        lte(day, latest),
        notExists(ranAlready),
      ),
    )
}

/** Remembers it first, so another server or the next round leaves this card alone. */
async function runOnce(rule: StoredRule, cardId: string, schedule: Schedule) {
  try {
    await db.transaction(async (tx) => {
      if (!(await remember(tx, rule.id, cardId, schedule))) return
      const [ready] = await whoseConditionsAreMet(tx, null, cardId, [rule])
      if (!ready) return
      await runRule(tx, null, cardId, ready)
      // It may have moved the due date to another day that came already, and must not go on.
      await remember(tx, rule.id, cardId, schedule)
    })
  } catch (error) {
    // Deleted in the meantime.
    if (!(error instanceof NotFoundError)) throw error
  }
}

/** Whether the rule did not run yet for the day the card has, if that is no later than the latest. */
async function remember(
  tx: Transaction,
  automationId: string,
  cardId: string,
  { day, latest }: Schedule,
) {
  await lockCard(tx, cardId)
  const [found] = await tx
    .select({ day: sql<string>`${day}::text` })
    .from(card)
    .where(and(eq(card.id, cardId), lte(day, latest)))
  if (!found) return false
  const added = await tx
    .insert(automationRun)
    .values({ automationId, cardId, dueDate: found.day })
    .onConflictDoNothing()
    .returning()
  return added.length > 0
}
