"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const setNotificationRule = authedAction(
  schemas.setNotificationRuleSchema,
  service.setNotificationRule,
)
export const setNotificationChoice = authedAction(
  schemas.setNotificationChoiceSchema,
  service.setNotificationChoice,
)
