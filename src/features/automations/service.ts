import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { automation } from "@/db/schema"
import { record } from "@/features/activity/record"
import { requireAutomation, requireBoard } from "@/features/projects/access"
import { getToday } from "@/features/server-settings/today"
import { AppError } from "@/lib/errors"
import { describeRule, isBroken } from "./describe"
import { getRuleOptions } from "./queries"
import type {
  createAutomationSchema,
  deleteAutomationSchema,
  Rule,
  switchAutomationSchema,
  updateAutomationSchema,
} from "./schemas"

const MAX_RULES = 50

/** Makes sure the rule can work on this board, and returns it as a sentence for the activity. */
async function checkRule(board: { id: string; projectId: string }, rule: Rule) {
  const options = await getRuleOptions(board)
  if (isBroken(rule, options)) {
    throw new AppError("Something this rule uses is gone. Choose something else.")
  }
  if (rule.trigger.type === "due" && rule.actions.some(({ type }) => type === "assignActor")) {
    throw new AppError("Nobody sets off a due date, so choose who to assign the card to.")
  }
  return describeRule(rule, options)
}

export async function createAutomation(
  userId: string,
  { boardId, trigger, actions }: z.output<typeof createAutomationSchema>,
) {
  const board = await requireBoard(userId, boardId)
  const rule = await checkRule(board, { trigger, actions })
  if ((await db.$count(automation, eq(automation.boardId, boardId))) >= MAX_RULES) {
    throw new AppError(`A board can have up to ${MAX_RULES} automations.`)
  }
  const activeFrom = await getToday()
  await db.transaction(async (tx) => {
    await tx.insert(automation).values({ boardId, trigger, actions, activeFrom })
    await record(tx, userId, board.place, { type: "automation.created", rule })
  })
}

export async function updateAutomation(
  userId: string,
  { automationId, trigger, actions }: z.output<typeof updateAutomationSchema>,
) {
  const { board, place } = await requireAutomation(userId, automationId)
  const rule = await checkRule(board, { trigger, actions })
  const activeFrom = await getToday()
  await db.transaction(async (tx) => {
    await tx
      .update(automation)
      .set({ trigger, actions, activeFrom })
      .where(eq(automation.id, automationId))
    await record(tx, userId, place, { type: "automation.changed", rule })
  })
}

export async function switchAutomation(
  userId: string,
  { automationId, isOn }: z.output<typeof switchAutomationSchema>,
) {
  const { board, place, ...before } = await requireAutomation(userId, automationId)
  if (before.isOn === isOn) return
  const rule = describeRule(before, await getRuleOptions(board))
  // Due dates that passed while it was off stay as they are.
  const activeFrom = isOn ? await getToday() : undefined
  await db.transaction(async (tx) => {
    await tx.update(automation).set({ isOn, activeFrom }).where(eq(automation.id, automationId))
    await record(tx, userId, place, { type: "automation.switched", rule, isOn })
  })
}

export async function deleteAutomation(
  userId: string,
  { automationId }: z.output<typeof deleteAutomationSchema>,
) {
  const { board, place, ...before } = await requireAutomation(userId, automationId)
  const rule = describeRule(before, await getRuleOptions(board))
  await db.transaction(async (tx) => {
    await tx.delete(automation).where(eq(automation.id, automationId))
    await record(tx, userId, place, { type: "automation.deleted", rule })
  })
}
