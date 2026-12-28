import { PRIORITY_DISPLAY } from "@/features/cards/priorities"
import type { RuleOptions } from "../rule-options"
import type { Condition } from "../schemas"
import { columnName, labelName, memberName, plural } from "./names"

/** What comes after "if". */
export function describeCondition(condition: Condition, options: RuleOptions) {
  switch (condition.type) {
    case "column":
      return `it ${isOrNot(condition.is)} in ${columnName(options, condition.columnId)}`
    case "label":
      return `it ${condition.is ? "has" : "doesn’t have"} ${labelName(options, condition.labelId)}`
    case "priority":
      return `its priority ${isOrNot(condition.is)} ${priorityName(condition.priority)}`
    case "minPriority":
      return `its priority is ${priorityName(condition.priority)} or higher`
    case "assignee":
      if (!condition.userId) return condition.is ? "nobody is assigned" : "someone is assigned"
      return `it ${isOrNot(condition.is)} assigned to ${memberName(options, condition.userId)}`
    case "hasDue":
      return `it has ${condition.is ? "a" : "no"} due date`
    case "overdue":
      return "it is overdue"
    case "dueWithin":
      return condition.days === 0
        ? "it is due today"
        : `it is due within ${plural(condition.days, "day")}`
    case "openSubtasks":
      return `it has ${condition.is ? "" : "no "}unfinished subtasks`
    case "actor":
      return `${memberName(options, condition.userId)} ${condition.is ? "did" : "didn’t do"} this`
  }
}

const isOrNot = (is: boolean) => (is ? "is" : "isn’t")

const priorityName = (priority: keyof typeof PRIORITY_DISPLAY) =>
  priority === "none" ? "not set" : PRIORITY_DISPLAY[priority].label
