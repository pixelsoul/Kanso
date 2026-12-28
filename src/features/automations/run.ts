import { and, asc, eq, isNull } from "drizzle-orm"
import type { Transaction } from "@/db"
import { automation, boardColumn, card } from "@/db/schema"
import { actAutomatically } from "@/features/activity/via"
import { isMet, loadFacts } from "./conditions"
import { isSetOffBy, type Happening } from "./happenings"
import { perform } from "./perform"
import type { Rule } from "./schemas"

type StoredRule = Rule & { id: string }

/**
 * Runs the board's rules for what someone just did to a card, in the same transaction. Only the
 * services for people call this, so what a rule does never sets off another, and none can go round
 * in circles. Which rules run is decided before the first does anything, for the same reason.
 */
export async function runAutomations(
  tx: Transaction,
  actor: string,
  cardId: string,
  happenings: Happening[],
) {
  if (happenings.length === 0) return
  const rules: StoredRule[] = await tx
    .select({
      id: automation.id,
      trigger: automation.trigger,
      conditions: automation.conditions,
      actions: automation.actions,
    })
    .from(automation)
    .innerJoin(boardColumn, eq(boardColumn.boardId, automation.boardId))
    .innerJoin(card, eq(card.columnId, boardColumn.id))
    .where(and(eq(card.id, cardId), isNull(card.archivedAt), automation.isOn))
    .orderBy(asc(automation.createdAt))
  const concerned = rules.filter(({ trigger }) =>
    happenings.some((happening) => isSetOffBy(trigger, happening)),
  )
  for (const rule of await whoseConditionsAreMet(tx, actor, cardId, concerned)) {
    await runRule(tx, actor, cardId, rule)
  }
}

export async function whoseConditionsAreMet<T extends Rule>(
  tx: Transaction,
  actor: string | null,
  cardId: string,
  rules: T[],
) {
  if (rules.length === 0) return []
  const facts = await loadFacts(tx, actor, cardId)
  if (!facts) return []
  const met: T[] = []
  for (const rule of rules) {
    const isReady = rule.conditions.every((condition) => isMet(condition, facts))
    if (isReady && (await isCrowded(tx, rule.trigger))) met.push(rule)
  }
  return met
}

/** Only rules about a crowded column ask for this. */
async function isCrowded(tx: Transaction, trigger: Rule["trigger"]) {
  if (trigger.type !== "crowded") return true
  const isThere = and(eq(card.columnId, trigger.columnId), isNull(card.archivedAt))
  return (await tx.$count(card, isThere)) > trigger.count
}

/** All steps of a rule happen, or none. If it fails, what people did themselves still goes through. */
export async function runRule(
  tx: Transaction,
  actor: string | null,
  cardId: string,
  { id, actions }: Pick<StoredRule, "id" | "actions">,
) {
  try {
    await actAutomatically(() =>
      tx.transaction(async (step) => {
        for (const action of actions) await perform(step, actor, cardId, action)
      }),
    )
  } catch (error) {
    console.error(`[automation ${id}]`, error)
  }
}
