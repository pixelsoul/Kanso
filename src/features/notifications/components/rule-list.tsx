"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAction } from "@/hooks/use-action"
import { setNotificationRule } from "../actions"
import {
  NOTIFICATION_KINDS,
  NOTIFICATION_RULES,
  NOTIFICATIONS,
  RULE_LABELS,
  type NotificationKind,
  type NotificationRule,
} from "../kinds"

export function RuleList({ rules }: { rules: Record<NotificationKind, NotificationRule> }) {
  return (
    <ul className="divide-y rounded-xl border">
      {NOTIFICATION_KINDS.map((kind) => (
        <RuleRow key={kind} kind={kind} rule={rules[kind]} />
      ))}
    </ul>
  )
}

function RuleRow({ kind, rule }: { kind: NotificationKind; rule: NotificationRule }) {
  const { run, isPending } = useAction(setNotificationRule)
  const { label, description } = NOTIFICATIONS[kind]
  return (
    <li className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="grid gap-1">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Select
        value={rule}
        disabled={isPending}
        onValueChange={(rule) => run({ kind, rule: rule as NotificationRule })}
      >
        <SelectTrigger aria-label={label} className="w-40 shrink-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          {NOTIFICATION_RULES.map((rule) => (
            <SelectItem key={rule} value={rule}>
              {RULE_LABELS[rule]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </li>
  )
}
