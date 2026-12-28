/** What people can be told about. The names are stored, so don't rename one that exists. */
export const NOTIFICATION_KINDS = [
  "assigned",
  "reminded",
  "commented",
  "finished",
  "rescheduled",
  "moved",
  "joined",
] as const
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number]

export const NOTIFICATION_RULES = ["on", "off", "never"] as const
export type NotificationRule = (typeof NOTIFICATION_RULES)[number]

export const RULE_LABELS: Record<NotificationRule, string> = {
  on: "On by default",
  off: "Off by default",
  never: "Never sent",
}

type Details = { label: string; description: string; rule: NotificationRule }

/** Nobody is told about what they did themselves. */
export const NOTIFICATIONS: Record<NotificationKind, Details> = {
  assigned: {
    label: "A card is assigned to you",
    description: "Someone else gives you a card.",
    rule: "on",
  },
  reminded: {
    label: "Messages from automations",
    description: "Reminders and other messages that a board’s automations are set to send you.",
    rule: "on",
  },
  commented: {
    label: "New comments",
    description: "On cards you created, are assigned to, or commented on.",
    rule: "on",
  },
  finished: {
    label: "A card is finished",
    description: "A card you created or are assigned to is moved to a done column.",
    rule: "on",
  },
  rescheduled: {
    label: "A due date changes",
    description: "On cards you created or are assigned to.",
    rule: "on",
  },
  moved: {
    label: "A card moves to another column",
    description: "For cards you created or are assigned to. This can be a lot of email.",
    rule: "off",
  },
  joined: {
    label: "Someone joins a project",
    description: "Only for projects you are an admin of.",
    rule: "on",
  },
}
