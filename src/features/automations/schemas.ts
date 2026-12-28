import { z } from "zod"
import { PRIORITIES } from "@/features/cards/priorities"
import { requiredText } from "@/lib/validation"

// Rules are stored as they are here, so don't change the meaning of one that exists.

const days = z.number().int().min(0).max(365)
const someDays = days.min(1)
const columnId = z.uuid()
const labelId = z.uuid()
const userId = z.string().min(1).max(100)
const priority = z.enum(PRIORITIES)

export const CARD_PLACES = ["top", "bottom"] as const
const place = z.enum(CARD_PLACES)

export const triggerSchema = z.discriminatedUnion("type", [
  /** In any column if it is null. */
  z.object({ type: z.literal("created"), columnId: columnId.nullable() }),
  z.object({ type: z.literal("moved"), columnId }),
  /** Created there or moved there. */
  z.object({ type: z.literal("entered"), columnId }),
  z.object({ type: z.literal("left"), columnId }),
  /** A card entered the column, which has more than this many cards with it. */
  z.object({ type: z.literal("crowded"), columnId, count: z.number().int().min(1).max(1_000) }),
  z.object({ type: z.literal("finished") }),
  /** This many days ago, or longer. */
  z.object({ type: z.literal("finishedFor"), days: someDays }),
  z.object({ type: z.literal("reopened") }),
  z.object({ type: z.literal("labeled"), labelId }),
  z.object({ type: z.literal("unlabeled"), labelId }),
  z.object({ type: z.literal("prioritized") }),
  z.object({ type: z.literal("reassigned") }),
  z.object({ type: z.literal("commented") }),
  z.object({ type: z.literal("subtasksDone") }),
  z.object({ type: z.literal("rescheduled") }),
  z.object({ type: z.literal("due"), daysBefore: days }),
])

/** Whether it must be so, or must not be. */
const is = z.boolean()

export const conditionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("column"), is, columnId }),
  z.object({ type: z.literal("label"), is, labelId }),
  z.object({ type: z.literal("priority"), is, priority }),
  z.object({ type: z.literal("minPriority"), priority }),
  /** Nobody if it is null. */
  z.object({ type: z.literal("assignee"), is, userId: userId.nullable() }),
  z.object({ type: z.literal("hasDue"), is }),
  z.object({ type: z.literal("overdue") }),
  /** Not overdue, and due in this many days or fewer. */
  z.object({ type: z.literal("dueWithin"), days }),
  z.object({ type: z.literal("openSubtasks"), is }),
  /** Who made the change that set off the rule. */
  z.object({ type: z.literal("actor"), is, userId }),
])

export const actionSchema = z.discriminatedUnion("type", [
  /** Rules from before there was a place leave a card alone that is in the column already. */
  z.object({ type: z.literal("move"), columnId, place: place.optional() }),
  /** Within the column it is in. */
  z.object({ type: z.literal("reorder"), place }),
  z.object({ type: z.literal("assign"), userId }),
  /** To whoever made the change that set off the rule. */
  z.object({ type: z.literal("assignActor") }),
  z.object({ type: z.literal("unassign") }),
  z.object({ type: z.literal("priority"), priority }),
  z.object({ type: z.literal("addLabel"), labelId }),
  z.object({ type: z.literal("removeLabel"), labelId }),
  /** Counted from the day the rule runs. */
  z.object({ type: z.literal("setDue"), days }),
  /** Counted from the due date it has. */
  z.object({
    type: z.literal("shiftDue"),
    days: someDays,
    direction: z.enum(["later", "earlier"]),
  }),
  z.object({ type: z.literal("clearDue") }),
  z.object({
    type: z.literal("addSubtasks"),
    titles: z.array(requiredText("Subtask", 200)).min(1, "Add at least one subtask.").max(30),
  }),
  z.object({ type: z.literal("finishSubtasks") }),
  z.object({ type: z.literal("comment"), body: requiredText("Comment", 5_000) }),
  z.object({ type: z.literal("archive") }),
  z.object({ type: z.literal("remind") }),
  z.object({ type: z.literal("email"), userId, message: requiredText("Message", 1_000) }),
])

export type Trigger = z.output<typeof triggerSchema>
export type Condition = z.output<typeof conditionSchema>
export type Action = z.output<typeof actionSchema>
/** When the trigger happens, and all conditions are met, all actions are done in their order. */
export type Rule = { trigger: Trigger; conditions: Condition[]; actions: Action[] }

export const MAX_CONDITIONS = 10
export const MAX_ACTIONS = 10

const rule = {
  trigger: triggerSchema,
  conditions: z.array(conditionSchema).max(MAX_CONDITIONS),
  actions: z.array(actionSchema).min(1, "Choose what should happen.").max(MAX_ACTIONS),
}
const automationId = z.uuid()

export const createAutomationSchema = z.object({ boardId: z.uuid(), ...rule })
export const updateAutomationSchema = z.object({ automationId, ...rule })
export const switchAutomationSchema = z.object({ automationId, isOn: z.boolean() })
export const deleteAutomationSchema = z.object({ automationId })
