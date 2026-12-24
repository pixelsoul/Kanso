"use server"

import { z } from "zod"
import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const setAvatarColor = authedAction(schemas.setAvatarColorSchema, service.setAvatarColor)
export const setAvatarPhoto = authedAction(schemas.setAvatarPhotoSchema, service.setAvatarPhoto)
export const deleteAvatarPhoto = authedAction(z.object({}), service.deleteAvatarPhoto)
