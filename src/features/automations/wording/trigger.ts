import type { RuleOptions } from "../rule-options"
import type { Trigger } from "../schemas"
import { columnName, labelName, plural } from "./names"

/** What comes after "When". */
export function describeTrigger(trigger: Trigger, options: RuleOptions) {
  switch (trigger.type) {
    case "created":
      if (!trigger.columnId) return "a card is added"
      return `a card is added to ${columnName(options, trigger.columnId)}`
    case "moved":
      return `a card moves to ${columnName(options, trigger.columnId)}`
    case "entered":
      return `a card is added or moved to ${columnName(options, trigger.columnId)}`
    case "left":
      return `a card leaves ${columnName(options, trigger.columnId)}`
    case "crowded":
      return `a card brings ${columnName(options, trigger.columnId)} to more than ${plural(trigger.count, "card")}`
    case "finished":
      return "a card is finished"
    case "finishedFor":
      return `a card has been finished for ${plural(trigger.days, "day")}`
    case "reopened":
      return "a finished card is reopened"
    case "labeled":
      return `a card gets ${labelName(options, trigger.labelId)}`
    case "unlabeled":
      return `a card loses ${labelName(options, trigger.labelId)}`
    case "prioritized":
      return "a card’s priority changes"
    case "reassigned":
      return "a card’s assignee changes"
    case "commented":
      return "someone comments on a card"
    case "subtasksDone":
      return "all subtasks of a card are finished"
    case "rescheduled":
      return "a card’s due date changes"
    case "due":
      return `a card is due ${describeDays(trigger.daysBefore)}`
  }
}

function describeDays(days: number) {
  if (days === 0) return "today"
  return days === 1 ? "tomorrow" : `in ${plural(days, "day")}`
}
