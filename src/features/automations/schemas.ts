import { z } from "zod"
import { PRIORITIES } from "@/features/cards/priorities"
import { requiredText } from "@/lib/validation"

// Rules are stored as they are here, so don't change the meaning of one that exists.

const days = z.number().int().min(0).max(365)

export const triggerSchema = z.discriminatedUnion("type", [
  /** In any column if it is null. */
  z.object({ type: z.literal("created"), columnId: z.uuid().nullable() }),
  z.object({ type: z.literal("moved"), columnId: z.uuid() }),
  z.object({ type: z.literal("labeled"), labelId: z.uuid() }),
  z.object({ type: z.literal("finished") }),
  z.object({ type: z.literal("due"), daysBefore: days }),
])

export const actionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("move"), columnId: z.uuid() }),
  z.object({ type: z.literal("assign"), userId: z.string().min(1).max(100) }),
  /** To whoever made the change that set off the rule. */
  z.object({ type: z.literal("assignActor") }),
  z.object({ type: z.literal("unassign") }),
  z.object({ type: z.literal("priority"), priority: z.enum(PRIORITIES) }),
  z.object({ type: z.literal("addLabel"), labelId: z.uuid() }),
  z.object({ type: z.literal("removeLabel"), labelId: z.uuid() }),
  /** Counted from the day the rule runs. */
  z.object({ type: z.literal("setDue"), days }),
  z.object({ type: z.literal("clearDue") }),
  z.object({
    type: z.literal("addSubtasks"),
    titles: z.array(requiredText("Subtask", 200)).min(1, "Add at least one subtask.").max(30),
  }),
  z.object({ type: z.literal("remind") }),
])

export type Trigger = z.output<typeof triggerSchema>
export type Action = z.output<typeof actionSchema>
export type Rule = { trigger: Trigger; actions: Action[] }

const rule = {
  trigger: triggerSchema,
  actions: z.array(actionSchema).min(1, "Choose what should happen.").max(10),
}
const automationId = z.uuid()

export const createAutomationSchema = z.object({ boardId: z.uuid(), ...rule })
export const updateAutomationSchema = z.object({ automationId, ...rule })
export const switchAutomationSchema = z.object({ automationId, isOn: z.boolean() })
export const deleteAutomationSchema = z.object({ automationId })
