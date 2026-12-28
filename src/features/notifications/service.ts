import type { z } from "zod"
import { db } from "@/db"
import { notificationChoice, notificationRule } from "@/db/schema"
import { requireServerAdmin } from "@/features/projects/access"
import type { setNotificationChoiceSchema, setNotificationRuleSchema } from "./schemas"

/** For everyone on the server. */
export async function setNotificationRule(
  userId: string,
  { kind, rule }: z.output<typeof setNotificationRuleSchema>,
) {
  await requireServerAdmin(userId)
  await db
    .insert(notificationRule)
    .values({ kind, rule })
    .onConflictDoUpdate({ target: notificationRule.kind, set: { rule, updatedAt: new Date() } })
}

/** People choose only for themselves, so this needs no access check. */
export async function setNotificationChoice(
  userId: string,
  { kind, isOn }: z.output<typeof setNotificationChoiceSchema>,
) {
  await db
    .insert(notificationChoice)
    .values({ userId, kind, isOn })
    .onConflictDoUpdate({
      target: [notificationChoice.userId, notificationChoice.kind],
      set: { isOn, updatedAt: new Date() },
    })
}
