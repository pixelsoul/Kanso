import { eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { db } from "@/db"
import { notificationChoice, notificationRule } from "@/db/schema"
import {
  NOTIFICATION_KINDS,
  NOTIFICATIONS,
  type NotificationKind,
  type NotificationRule,
} from "./kinds"

export async function getNotificationRules(source: Transaction | typeof db = db) {
  const saved = await source.select().from(notificationRule)
  const ruleOf = (kind: NotificationKind) =>
    saved.find((row) => row.kind === kind)?.rule ?? NOTIFICATIONS[kind].rule
  return Object.fromEntries(NOTIFICATION_KINDS.map((kind) => [kind, ruleOf(kind)])) as Record<
    NotificationKind,
    NotificationRule
  >
}

/** What someone can choose, and whether it is on for them. Leaves out what admins ruled out. */
export async function listNotificationChoices(userId: string) {
  const [rules, chosen] = await Promise.all([
    getNotificationRules(),
    db.select().from(notificationChoice).where(eq(notificationChoice.userId, userId)),
  ])
  return NOTIFICATION_KINDS.filter((kind) => rules[kind] !== "never").map((kind) => ({
    kind,
    isOn: chosen.find((row) => row.kind === kind)?.isOn ?? rules[kind] === "on",
  }))
}
