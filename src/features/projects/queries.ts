import { asc, count, desc, eq } from "drizzle-orm"
import { db } from "@/db"
import { board, cardLabel, label, project, projectMember } from "@/db/schema"
import { PERSON } from "@/features/avatars/queries"
import { listBoardSummaries } from "@/features/boards/queries"

/** The user's own order, favorites first. */
const HOME_ORDER = [desc(projectMember.isFavorite), asc(projectMember.position)]

export async function listProjects(userId: string) {
  const memberships = await db.query.projectMember.findMany({
    where: eq(projectMember.userId, userId),
    columns: { projectId: true, isFavorite: true },
    orderBy: HOME_ORDER,
    with: {
      project: {
        columns: { id: true, name: true },
        with: { members: { columns: { userId: true }, with: { user: PERSON } } },
      },
    },
  })
  const boards = await listBoardSummaries(memberships.map(({ projectId }) => projectId))
  return memberships.map(({ isFavorite, project: { members, ...found } }) => ({
    ...found,
    isFavorite,
    members: members.map((member) => member.user),
    boards: boards.filter((candidate) => candidate.projectId === found.id),
  }))
}

/** The user's projects and boards by name, in the same order as on the home page. */
export async function listNavProjects(userId: string) {
  const memberships = await db.query.projectMember.findMany({
    where: eq(projectMember.userId, userId),
    columns: {},
    orderBy: HOME_ORDER,
    with: {
      project: {
        columns: { id: true, name: true },
        with: { boards: { columns: { id: true, name: true }, orderBy: asc(board.createdAt) } },
      },
    },
  })
  return memberships.map((membership) => membership.project)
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
export type NavProjectData = Awaited<ReturnType<typeof listNavProjects>>[number]
export type LabelWithUsage = Awaited<ReturnType<typeof listLabelsWithUsage>>[number]
