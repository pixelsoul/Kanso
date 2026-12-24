"use server"

import { authedAction } from "@/lib/action"
import * as service from "./import-service"
import * as schemas from "./schemas"

export const importProject = authedAction(schemas.importProjectSchema, service.importProject)
export const importBoard = authedAction(schemas.importBoardSchema, service.importBoard)
