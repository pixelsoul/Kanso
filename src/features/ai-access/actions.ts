"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createAccessKey = authedAction(schemas.createAccessKeySchema, service.createAccessKey)
export const deleteAccessKey = authedAction(schemas.deleteAccessKeySchema, service.deleteAccessKey)
