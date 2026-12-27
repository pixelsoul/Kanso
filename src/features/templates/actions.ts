"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const saveTemplate = authedAction(schemas.saveTemplateSchema, service.saveTemplate)
export const updateTemplate = authedAction(schemas.updateTemplateSchema, service.updateTemplate)
export const deleteTemplate = authedAction(schemas.deleteTemplateSchema, service.deleteTemplate)
