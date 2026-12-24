"use server"

import { authedAction } from "@/lib/action"
import * as schemas from "./schemas"
import * as service from "./service"

export const createLabel = authedAction(schemas.createLabelSchema, service.createLabel)
export const createLabelOnCard = authedAction(
  schemas.createLabelOnCardSchema,
  service.createLabelOnCard,
)
export const updateLabel = authedAction(schemas.updateLabelSchema, service.updateLabel)
export const deleteLabel = authedAction(schemas.deleteLabelSchema, service.deleteLabel)
export const setCardLabel = authedAction(schemas.setCardLabelSchema, service.setCardLabel)
