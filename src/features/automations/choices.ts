import type { RuleOptions } from "./describe"
import type { Action, Trigger } from "./schemas"

type TriggerType = Trigger["type"]
type ActionType = Action["type"]

export const TRIGGER_NAMES: Record<TriggerType, string> = {
  created: "A card is added",
  moved: "A card moves to a column",
  labeled: "A card gets a label",
  finished: "A card is finished",
  due: "A due date comes up",
}

export const ACTION_NAMES: Record<ActionType, string> = {
  move: "Move it to a column",
  assign: "Assign it to someone",
  assignActor: "Assign it to whoever did this",
  unassign: "Unassign it",
  priority: "Set the priority",
  addLabel: "Add a label",
  removeLabel: "Remove a label",
  setDue: "Set the due date",
  clearDue: "Remove the due date",
  addSubtasks: "Add subtasks",
  remind: "Email its assignee a reminder",
}

const list = <T extends string>(names: Record<T, string>, isPossible: (type: T) => boolean) =>
  (Object.entries(names) as [T, string][]).map(([id, name]) => ({
    id,
    name,
    disabled: !isPossible(id),
  }))

const NEEDS_LABEL: string[] = ["labeled", "addLabel", "removeLabel"]
const NEEDS_COLUMN: string[] = ["moved", "move"]

const isPossible = (type: string, { columns, labels }: RuleOptions) =>
  !(NEEDS_LABEL.includes(type) && labels.length === 0) &&
  !(NEEDS_COLUMN.includes(type) && columns.length === 0)

export const triggerChoices = (options: RuleOptions) =>
  list(TRIGGER_NAMES, (type) => isPossible(type, options))

/** A due date comes by itself, so then there is nobody to assign a card to for doing it. */
export const actionChoices = (options: RuleOptions, trigger: Trigger) =>
  list(
    ACTION_NAMES,
    (type) => isPossible(type, options) && !(type === "assignActor" && trigger.type === "due"),
  )

/** The choices already have what they need, so the first of each list exists. */
export function newTrigger(type: TriggerType, { columns, labels }: RuleOptions): Trigger {
  switch (type) {
    case "created":
      return { type, columnId: null }
    case "moved":
      return { type, columnId: columns[0].id }
    case "labeled":
      return { type, labelId: labels[0].id }
    case "finished":
      return { type }
    case "due":
      return { type, daysBefore: 0 }
  }
}

export function newAction(type: ActionType, { columns, labels, members }: RuleOptions): Action {
  switch (type) {
    case "move":
      return { type, columnId: columns[0].id }
    case "assign":
      return { type, userId: members[0].id }
    case "priority":
      return { type, priority: "high" }
    case "addLabel":
    case "removeLabel":
      return { type, labelId: labels[0].id }
    case "setDue":
      return { type, days: 7 }
    case "addSubtasks":
      return { type, titles: [] }
    default:
      return { type }
  }
}
