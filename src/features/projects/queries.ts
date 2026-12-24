import { asc, count, eq } from "drizzle-orm"
import { db } from "@/db"
import { cardLabel, label, project, projectMember } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"
import { listBoardSummaries } from "@/features/boards/queries"

export async function listProjects(userId: string) {
  const memberships = await db.query.projectMember.findMany({
    where: eq(projectMember.userId, userId),
    columns: { projectId: true },
    with: {
      project: {
        columns: { id: true, name: true },
        with: { members: { columns: { userId: true }, with: { user: PERSON } } },
      },
    },
  })
  const boards = await listBoardSummaries(memberships.map(({ projectId }) => projectId))
  return memberships
    .map(({ project: { members, ...found } }) => ({
      ...found,
      members: members.map((member) => member.user),
      boards: boards.filter((candidate) => candidate.projectId === found.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Call `requireProject` first: this does not check access. */
export async function getProject(projectId: string) {
  return db.query.project.findFirst({
    where: eq(project.id, projectId),
    columns: { id: true, name: true, key: true },
  })
}

/** Call `requireProject` first: this does not check access. */
export async function listLabelsWithUsage(projectId: string) {
  return db
    .select({
      id: label.id,
      name: label.name,
      color: label.color,
      cardCount: count(cardLabel.cardId),
    })
    .from(label)
    .leftJoin(cardLabel, eq(cardLabel.labelId, label.id))
    .where(eq(label.projectId, projectId))
    .groupBy(label.id)
    .orderBy(asc(label.name))
}

export type ProjectSummary = Awaited<ReturnType<typeof listProjects>>[number]
export type LabelWithUsage = Awaited<ReturnType<typeof listLabelsWithUsage>>[number]
