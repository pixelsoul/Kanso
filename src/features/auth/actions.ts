"use server"

import { z } from "zod"
import { authedAction, openAction } from "@/lib/action"
import * as emailAddress from "./email-address-service"
import * as schemas from "./schemas"
import * as service from "./service"

export const renameUser = authedAction(schemas.renameUserSchema, service.renameUser)

export const changeEmail = authedAction(schemas.changeEmailSchema, emailAddress.changeEmail)
export const resendConfirmation = authedAction(z.object({}), emailAddress.resendConfirmation)
export const confirmEmail = openAction(schemas.confirmEmailSchema, emailAddress.confirmEmail)
