import { PRIORITY_DISPLAY } from "@/features/cards/priorities"
import type { Action, Rule, Trigger } from "./schemas"

type Option = { id: string; name: string }

/** What rules of a board can refer to. */
export type RuleOptions = { columns: Option[]; labels: Option[]; members: Option[] }

/** The rule as a sentence, such as "When a card moves to Review, assign it to Anna". */
export function describeRule({ trigger, actions }: Rule, options: RuleOptions) {
  const steps = actions.map((action) => describeAction(action, options))
  const last = steps.pop()
  const list = steps.length > 0 ? `${steps.join(", ")} and ${last}` : last
  return `When ${describeTrigger(trigger, options)}, ${list}`
}

function describeTrigger(trigger: Trigger, { columns, labels }: RuleOptions) {
  switch (trigger.type) {
    case "created":
      if (!trigger.columnId) return "a card is added"
      return `a card is added to ${nameOf(columns, trigger.columnId, "a deleted column")}`
    case "moved":
      return `a card moves to ${nameOf(columns, trigger.columnId, "a deleted column")}`
    case "labeled":
      return `a card gets ${labelOf(labels, trigger.labelId)}`
    case "finished":
      return "a card is finished"
    case "due":
      return `a card is due ${describeDays(trigger.daysBefore)}`
  }
}

function describeAction(action: Action, { columns, labels, members }: RuleOptions) {
  switch (action.type) {
    case "move":
      return `move it to ${nameOf(columns, action.columnId, "a deleted column")}`
    case "assign":
      return `assign it to ${nameOf(members, action.userId, "a former member")}`
    case "assignActor":
      return "assign it to whoever did this"
    case "unassign":
      return "unassign it"
    case "priority":
      return `set the priority to ${PRIORITY_DISPLAY[action.priority].label}`
    case "addLabel":
      return `add ${labelOf(labels, action.labelId)}`
    case "removeLabel":
      return `remove ${labelOf(labels, action.labelId)}`
    case "setDue":
      return `make it due ${action.days === 0 ? "the same day" : `${plural(action.days, "day")} later`}`
    case "clearDue":
      return "remove the due date"
    case "addSubtasks":
      return `add ${plural(action.titles.length, "subtask")} (${action.titles.join(", ")})`
    case "remind":
      return "email its assignee a reminder"
  }
}

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`

function describeDays(days: number) {
  if (days === 0) return "today"
  return days === 1 ? "tomorrow" : `in ${days} days`
}

const nameOf = (options: Option[], id: string, otherwise: string) =>
  options.find((option) => option.id === id)?.name ?? otherwise

function labelOf(labels: Option[], id: string) {
  const name = nameOf(labels, id, "")
  return name ? `the label ${name}` : "a deleted label"
}

/** Whether a rule refers to something that no longer exists. */
export function isBroken({ trigger, actions }: Rule, { columns, labels, members }: RuleOptions) {
  return [trigger, ...actions].some(
    (part) =>
      ("columnId" in part && part.columnId !== null && !has(columns, part.columnId)) ||
      ("labelId" in part && !has(labels, part.labelId)) ||
      ("userId" in part && !has(members, part.userId)),
  )
}

const has = (options: Option[], id: string) => options.some((option) => option.id === id)
