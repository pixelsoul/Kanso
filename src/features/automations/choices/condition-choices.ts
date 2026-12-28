import { needsActor } from "../needs-actor"
import type { RuleOptions } from "../rule-options"
import type { Condition, Trigger } from "../schemas"
import { toChoices, type ChoiceInfo } from "./to-choices"

const CONDITIONS: Record<Condition["type"], ChoiceInfo> = {
  column: { name: "Column", group: "Card", needs: "columns" },
  label: { name: "Label", group: "Card", needs: "labels" },
  priority: { name: "Priority", group: "Card" },
  minPriority: { name: "Priority is at least", group: "Card" },
  assignee: { name: "Assignee", group: "Card" },
  openSubtasks: { name: "Unfinished subtasks", group: "Card" },
  hasDue: { name: "Has a due date", group: "Dates" },
  dueWithin: { name: "Is due soon", group: "Dates" },
  overdue: { name: "Is overdue", group: "Dates" },
  actor: { name: "Who did this", group: "People" },
}

export const conditionChoices = (options: RuleOptions, trigger: Trigger) =>
  toChoices(CONDITIONS, options, (type) => !(trigger.type === "due" && needsActor(type)))

/** Only for the choices that are possible, so the first of each list it needs exists. */
export function newCondition(
  type: Condition["type"],
  { columns, labels, members }: RuleOptions,
): Condition {
  switch (type) {
    case "column":
      return { type, is: true, columnId: columns[0].id }
    case "label":
      return { type, is: true, labelId: labels[0].id }
    case "priority":
      return { type, is: true, priority: "high" }
    case "minPriority":
      return { type, priority: "high" }
    case "assignee":
      return { type, is: true, userId: null }
    case "actor":
      return { type, is: true, userId: members[0].id }
    case "hasDue":
    case "openSubtasks":
      return { type, is: true }
    case "dueWithin":
      return { type, days: 3 }
    case "overdue":
      return { type }
  }
}
