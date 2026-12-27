"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createProject = authedAction(schemas.createProjectSchema, service.createProject)
export const renameProject = authedAction(schemas.renameProjectSchema, service.renameProject)
export const moveProject = authedAction(schemas.moveProjectSchema, service.moveProject)
export const setFavorite = authedAction(schemas.setFavoriteSchema, service.setFavorite)
export const deleteProject = authedAction(schemas.deleteProjectSchema, service.deleteProject)
