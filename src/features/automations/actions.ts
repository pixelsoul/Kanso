"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createAutomation = authedAction(
  schemas.createAutomationSchema,
  service.createAutomation,
)
export const updateAutomation = authedAction(
  schemas.updateAutomationSchema,
  service.updateAutomation,
)
export const switchAutomation = authedAction(
  schemas.switchAutomationSchema,
  service.switchAutomation,
)
export const deleteAutomation = authedAction(
  schemas.deleteAutomationSchema,
  service.deleteAutomation,
)
