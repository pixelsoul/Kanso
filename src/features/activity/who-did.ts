import type { ActivityEntry } from "./queries"

/** What people see in place of a name when a rule of a board did something. */
export const AN_AUTOMATION = "An automation"

export function whoDid({ isAutomatic, actor }: Pick<ActivityEntry, "isAutomatic" | "actor">) {
  if (isAutomatic) return AN_AUTOMATION
  return actor?.name ?? "A deleted user"
}
