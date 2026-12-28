import { PRIORITY_DISPLAY } from "@/features/cards/priorities"
import type { RuleOptions } from "../rule-options"
import type { Action } from "../schemas"
import { columnName, labelName, memberName, plural, quote } from "./names"

export function describeAction(action: Action, options: RuleOptions) {
  switch (action.type) {
    case "move": {
      const end = action.place === "top" ? "the top of " : ""
      return `move it to ${end}${columnName(options, action.columnId)}`
    }
    case "reorder":
      return `move it to the ${action.place} of its column`
    case "archive":
      return "archive it"
    case "assign":
      return `assign it to ${memberName(options, action.userId)}`
    case "assignActor":
      return "assign it to whoever did this"
    case "unassign":
      return "unassign it"
    case "priority":
      return `set the priority to ${PRIORITY_DISPLAY[action.priority].label}`
    case "addLabel":
      return `add ${labelName(options, action.labelId)}`
    case "removeLabel":
      return `remove ${labelName(options, action.labelId)}`
    case "setDue":
      return `make it due ${action.days === 0 ? "the same day" : `${plural(action.days, "day")} later`}`
    case "shiftDue":
      return `move the due date ${plural(action.days, "day")} ${action.direction}`
    case "clearDue":
      return "remove the due date"
    case "addSubtasks":
      return describeSubtasks(action.titles.filter((title) => title.trim()))
    case "finishSubtasks":
      return "finish all subtasks"
    case "comment":
      return `comment${quote(action.body)}`
    case "remind":
      return "email its assignee a reminder"
    case "email":
      return `email ${memberName(options, action.userId)}${quote(action.message)}`
  }
}

const describeSubtasks = (titles: string[]) =>
  titles.length === 0
    ? "add subtasks"
    : `add ${plural(titles.length, "subtask")} (${titles.join(", ")})`
