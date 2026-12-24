import { z } from "zod"
import { projectRole } from "@/db/schema"

const projectId = z.uuid()
const memberId = z.string().max(100)

export const createInviteSchema = z.object({ projectId })
export const deleteInviteSchema = z.object({ projectId })
export const joinProjectSchema = z.object({ token: z.string().max(100) })
export const setMemberRoleSchema = z.object({
  projectId,
  memberId,
  role: z.enum(projectRole.enumValues),
})
export const removeMemberSchema = z.object({ projectId, memberId })
