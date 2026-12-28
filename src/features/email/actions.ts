"use server"

import { z } from "zod"
import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const saveEmailSettings = authedAction(
  schemas.saveEmailSettingsSchema,
  service.saveEmailSettings,
)
export const setEmailEnabled = authedAction(schemas.setEmailEnabledSchema, service.setEmailEnabled)
export const deleteEmailSettings = authedAction(z.object({}), service.deleteEmailSettings)
export const sendTestEmail = authedAction(z.object({}), service.sendTestEmail)
