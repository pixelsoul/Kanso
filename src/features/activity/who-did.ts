import type { ActivityEntry } from "./queries"

export function whoDid({ isAutomatic, actor }: Pick<ActivityEntry, "isAutomatic" | "actor">) {
  if (isAutomatic) return "An automation"
  return actor?.name ?? "A deleted user"
}
