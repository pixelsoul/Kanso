"use server"

import { authedAction } from "@/lib/action"
import * as inviteService from "./invite-service"
import * as schemas from "./schemas"
import * as service from "./service"

export const createInvite = authedAction(schemas.createInviteSchema, inviteService.createInvite)
export const deleteInvite = authedAction(schemas.deleteInviteSchema, inviteService.deleteInvite)
export const joinProject = authedAction(schemas.joinProjectSchema, inviteService.joinProject)
export const setMemberRole = authedAction(schemas.setMemberRoleSchema, service.setMemberRole)
export const removeMember = authedAction(schemas.removeMemberSchema, service.removeMember)
