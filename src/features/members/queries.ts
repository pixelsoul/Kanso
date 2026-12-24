import { and, asc, eq, gt, sql } from "drizzle-orm"
import { db } from "@/db"
import { project, projectInvite, projectMember } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"

const isValid = gt(projectInvite.expiresAt, sql`now()`)

/** Call `requireProject` first: this does not check access. */
export async function listMembers(projectId: string) {
  const members = await db.query.projectMember.findMany({
    where: eq(projectMember.projectId, projectId),
    columns: { role: true },
    with: { user: { ...PERSON, columns: { ...PERSON.columns, email: true } } },
    orderBy: asc(projectMember.createdAt),
  })
  return members.map(({ role, user }) => ({ ...user, role }))
}

/** Call `requireProjectAdmin` first: whoever has the token can join. */
export async function getInvite(projectId: string) {
  const invite = await db.query.projectInvite.findFirst({
    columns: { token: true, expiresAt: true },
    where: and(eq(projectInvite.projectId, projectId), isValid),
  })
  return invite ?? null
}

/** The project an invite link is for, or null when the link isn't valid (any more). */
export async function findInvitedProject(token: string) {
  const [found] = await db
    .select({ id: project.id, name: project.name })
    .from(projectInvite)
    .innerJoin(project, eq(project.id, projectInvite.projectId))
    .where(and(eq(projectInvite.token, token), isValid))
  return found ?? null
}

export type Member = Awaited<ReturnType<typeof listMembers>>[number]
