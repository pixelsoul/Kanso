"use server"

import { z } from "zod"
import { authedAction } from "@/lib/action"
import * as service from "./service"

export const createFeedLink = authedAction(z.object({}), service.createFeedLink)
export const deleteFeedLink = authedAction(z.object({}), service.deleteFeedLink)
