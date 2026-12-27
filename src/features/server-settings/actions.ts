"use server"

import { authedAction } from "@/lib/action"
import { updateServerSettingsSchema } from "./schemas"
import * as service from "./service"

export const updateServerSettings = authedAction(
  updateServerSettingsSchema,
  service.updateServerSettings,
)
