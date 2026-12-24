"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createBoard = authedAction(schemas.createBoardSchema, service.createBoard)
export const updateBoard = authedAction(schemas.updateBoardSchema, service.updateBoard)
export const deleteBoard = authedAction(schemas.deleteBoardSchema, service.deleteBoard)
