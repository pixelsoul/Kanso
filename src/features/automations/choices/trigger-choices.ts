import type { RuleOptions } from "../rule-options"
import type { Trigger } from "../schemas"
import { toChoices, type ChoiceInfo } from "./to-choices"

const TRIGGERS: Record<Trigger["type"], ChoiceInfo> = {
  created: { name: "A card is added", group: "Moving" },
  moved: { name: "A card moves to a column", group: "Moving", needs: "columns" },
  entered: { name: "A card is added or moved to a column", group: "Moving", needs: "columns" },
  left: { name: "A card leaves a column", group: "Moving", needs: "columns" },
  crowded: { name: "A column gets too many cards", group: "Moving", needs: "columns" },
  finished: { name: "A card is finished", group: "Moving" },
  reopened: { name: "A finished card is reopened", group: "Moving" },
  labeled: { name: "A card gets a label", group: "Details", needs: "labels" },
  unlabeled: { name: "A card loses a label", group: "Details", needs: "labels" },
  prioritized: { name: "A priority changes", group: "Details" },
  reassigned: { name: "An assignee changes", group: "Details" },
  subtasksDone: { name: "All subtasks are finished", group: "Details" },
  commented: { name: "Someone comments", group: "Details" },
  finishedFor: { name: "A card has been finished for a while", group: "Dates" },
  due: { name: "A due date comes up", group: "Dates" },
  rescheduled: { name: "A due date changes", group: "Dates" },
}

export const triggerChoices = (options: RuleOptions) => toChoices(TRIGGERS, options)

/** Only for the choices that are possible, so the first of each list it needs exists. */
export function newTrigger(type: Trigger["type"], { columns, labels }: RuleOptions): Trigger {
  switch (type) {
    case "created":
      return { type, columnId: null }
    case "moved":
    case "entered":
    case "left":
      return { type, columnId: columns[0].id }
    case "crowded":
      return { type, columnId: columns[0].id, count: 5 }
    case "labeled":
    case "unlabeled":
      return { type, labelId: labels[0].id }
    case "finishedFor":
      return { type, days: 14 }
    case "due":
      return { type, daysBefore: 0 }
    default:
      return { type }
  }
}
