import type { RuleOptions } from "../rule-options"
import type { Action, Trigger } from "../schemas"
import { fits } from "../timed"
import { toChoices, type ChoiceInfo } from "./to-choices"

const ACTIONS: Record<Action["type"], ChoiceInfo> = {
  move: { name: "Move it to a column", group: "Moving", needs: "columns" },
  reorder: { name: "Move it within its column", group: "Moving" },
  archive: { name: "Archive it", group: "Moving" },
  assign: { name: "Assign it to someone", group: "Details" },
  assignActor: { name: "Assign it to whoever did this", group: "Details" },
  unassign: { name: "Unassign it", group: "Details" },
  priority: { name: "Set the priority", group: "Details" },
  addLabel: { name: "Add a label", group: "Details", needs: "labels" },
  removeLabel: { name: "Remove a label", group: "Details", needs: "labels" },
  setDue: { name: "Set the due date", group: "Dates" },
  shiftDue: { name: "Move the due date", group: "Dates" },
  clearDue: { name: "Remove the due date", group: "Dates" },
  addSubtasks: { name: "Add subtasks", group: "Subtasks" },
  finishSubtasks: { name: "Finish all subtasks", group: "Subtasks" },
  comment: { name: "Write a comment", group: "Telling people" },
  remind: { name: "Email its assignee a reminder", group: "Telling people" },
  email: { name: "Email someone", group: "Telling people" },
}

export const actionChoices = (options: RuleOptions, trigger: Trigger) =>
  toChoices(ACTIONS, options, (type) => fits(trigger, type))

/** Only for the choices that are possible, so the first of each list it needs exists. */
export function newAction(type: Action["type"], { columns, labels, members }: RuleOptions): Action {
  switch (type) {
    case "move":
      return { type, columnId: columns[0].id, place: "bottom" }
    case "reorder":
      return { type, place: "top" }
    case "assign":
      return { type, userId: members[0].id }
    case "priority":
      return { type, priority: "high" }
    case "addLabel":
    case "removeLabel":
      return { type, labelId: labels[0].id }
    case "setDue":
      return { type, days: 7 }
    case "shiftDue":
      return { type, days: 7, direction: "later" }
    case "addSubtasks":
      return { type, titles: [] }
    case "comment":
      return { type, body: "" }
    case "email":
      return { type, userId: members[0].id, message: "" }
    default:
      return { type }
  }
}
