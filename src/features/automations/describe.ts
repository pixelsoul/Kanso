import { has, type RuleOptions } from "./rule-options"
import type { Rule } from "./schemas"
import { describeAction } from "./wording/action"
import { describeCondition } from "./wording/condition"
import { listOf } from "./wording/names"
import { describeTrigger } from "./wording/trigger"

/** The rule as a sentence, such as "When a card moves to Review, assign it to Anna". */
export function describeRule({ trigger, conditions, actions }: Rule, options: RuleOptions) {
  const checks = listOf(conditions.map((condition) => describeCondition(condition, options)))
  return [
    `When ${describeTrigger(trigger, options)}`,
    ...(checks ? [`if ${checks}`] : []),
    listOf(actions.map((action) => describeAction(action, options))),
  ].join(", ")
}

/** Whether a rule refers to something that no longer exists. */
export function isBroken(
  { trigger, conditions, actions }: Rule,
  { columns, labels, members }: RuleOptions,
) {
  return [trigger, ...conditions, ...actions].some(
    (part) =>
      ("columnId" in part && part.columnId !== null && !has(columns, part.columnId)) ||
      ("labelId" in part && !has(labels, part.labelId)) ||
      ("userId" in part && part.userId !== null && !has(members, part.userId)),
  )
}
