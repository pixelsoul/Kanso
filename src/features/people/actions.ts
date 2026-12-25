"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createResetLink = authedAction(schemas.createResetLinkSchema, service.createResetLink)
