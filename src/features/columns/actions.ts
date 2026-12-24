"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createColumn = authedAction(schemas.createColumnSchema, service.createColumn)
export const updateColumn = authedAction(schemas.updateColumnSchema, service.updateColumn)
export const moveColumn = authedAction(schemas.moveColumnSchema, service.moveColumn)
export const deleteColumn = authedAction(schemas.deleteColumnSchema, service.deleteColumn)
