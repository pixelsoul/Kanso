"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const renameUser = authedAction(schemas.renameUserSchema, service.renameUser)
