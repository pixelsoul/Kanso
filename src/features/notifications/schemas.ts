import { z } from "zod"
import { NOTIFICATION_KINDS, NOTIFICATION_RULES } from "./kinds"

const kind = z.enum(NOTIFICATION_KINDS)

export const setNotificationRuleSchema = z.object({ kind, rule: z.enum(NOTIFICATION_RULES) })
export const setNotificationChoiceSchema = z.object({ kind, isOn: z.boolean() })
