import type { Rule } from "@/features/automations/schemas"

export const ARCHIVE_AFTER_DAYS = 14

/** What the button on the archive page sets up. After that it is an automation like any other. */
export const ARCHIVE_RULE: Rule = {
  trigger: { type: "finishedFor", days: ARCHIVE_AFTER_DAYS },
  conditions: [],
  actions: [{ type: "archive" }],
}

export const archivesByItself = ({ trigger, actions }: Rule) =>
  trigger.type === "finishedFor" && actions.some(({ type }) => type === "archive")
