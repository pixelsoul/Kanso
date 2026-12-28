import type { Action, Condition, Rule } from "./schemas"

const NEED_ACTOR: (Action | Condition)["type"][] = ["assignActor", "actor"]

export const needsActor = (type: (Action | Condition)["type"]) => NEED_ACTOR.includes(type)

/** A due date comes by itself, so then a rule can't ask or use who did it. */
export const lacksActor = ({ trigger, conditions, actions }: Rule) =>
  trigger.type === "due" && [...conditions, ...actions].some(({ type }) => needsActor(type))
