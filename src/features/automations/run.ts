import { and, asc, eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { automation, boardColumn, card } from "@/db/schema"
import { actAutomatically } from "@/features/activity/via"
import { perform } from "./perform"
import type { Rule, Trigger } from "./schemas"

/** What just happened to a card. */
export type Happening =
  | { type: "created" | "moved"; columnId: string }
  | { type: "labeled"; labelId: string }
  | { type: "finished" }

/**
 * Runs the board's rules for what someone just did to a card, in the same transaction. Only the
 * services for people call this, so what a rule does never sets off another, and none can go round
 * in circles.
 */
export async function runAutomations(
  tx: Transaction,
  actor: string,
  cardId: string,
  happenings: Happening[],
) {
  const rules = await tx
    .select({ id: automation.id, trigger: automation.trigger, actions: automation.actions })
    .from(automation)
    .innerJoin(boardColumn, eq(boardColumn.boardId, automation.boardId))
    .innerJoin(card, eq(card.columnId, boardColumn.id))
    .where(and(eq(card.id, cardId), automation.isOn))
    .orderBy(asc(automation.createdAt))
  for (const rule of rules) {
    if (happenings.some((happening) => isSetOffBy(rule.trigger, happening))) {
      await runRule(tx, actor, cardId, rule)
    }
  }
}

function isSetOffBy(trigger: Trigger, happening: Happening) {
  if (trigger.type === "created" && happening.type === "created") {
    return trigger.columnId === null || trigger.columnId === happening.columnId
  }
  if (trigger.type === "moved" && happening.type === "moved") {
    return trigger.columnId === happening.columnId
  }
  if (trigger.type === "labeled" && happening.type === "labeled") {
    return trigger.labelId === happening.labelId
  }
  return trigger.type === "finished" && happening.type === "finished"
}

/** All steps of a rule happen, or none. If it fails, what people did themselves still goes through. */
export async function runRule(
  tx: Transaction,
  actor: string | null,
  cardId: string,
  { id, actions }: Pick<Rule, "actions"> & { id: string },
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
