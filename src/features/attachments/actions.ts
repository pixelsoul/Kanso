"use server"

import { authedAction } from "@/lib/action"
import { deleteAttachmentSchema } from "./schemas"
import * as service from "./service"

export const deleteAttachment = authedAction(deleteAttachmentSchema, service.deleteAttachment)
