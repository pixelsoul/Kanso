import type { Action, Condition, Rule, Trigger } from "./schemas"

/** Triggers that come with time, so nobody sets them off. `run-timed.ts` looks for them. */
export const TIMED = ["due", "finishedFor"] as const satisfies Trigger["type"][]
export type TimedTrigger = Extract<Trigger, { type: (typeof TIMED)[number] }>

const isTimed = ({ type }: Trigger) => TIMED.some((timed) => timed === type)

const NEED_ACTOR: (Action | Condition)["type"][] = ["assignActor", "actor"]

/** Whether a rule with this trigger can have this part: some ask for, or use, who did it. */
export const fits = (trigger: Trigger, type: (Action | Condition)["type"]) =>
  !(isTimed(trigger) && NEED_ACTOR.includes(type))

export const lacksActor = ({ trigger, conditions, actions }: Rule) =>
  [...conditions, ...actions].some(({ type }) => !fits(trigger, type))
