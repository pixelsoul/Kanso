import { asc, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { board, boardColumn, label, project } from "@/db/schema"
import { projectIdsOf } from "@/features/projects/access"

const NAMED = { id: true, name: true } as const

/** The outline of everything the person can reach, with the ids that other tools ask for. */
export async function listProjects(userId: string) {
  const projects = await db.query.project.findMany({
    where: inArray(project.id, projectIdsOf(userId)),
    columns: { ...NAMED, key: true },
    orderBy: asc(project.name),
    with: {
      members: { columns: {}, with: { user: { columns: NAMED } } },
      labels: { columns: NAMED, orderBy: asc(label.name) },
      boards: {
        columns: NAMED,
        orderBy: asc(board.createdAt),
        with: {
          columns: {
            columns: { ...NAMED, isDone: true },
            orderBy: asc(boardColumn.position),
          },
        },
      },
    },
  })
  const you = await db.query.user.findFirst({
    columns: NAMED,
    where: (user) => eq(user.id, userId),
  })
  return {
    you,
    projects: projects.map(({ members, ...rest }) => ({
      ...rest,
      members: members.map((member) => member.user),
    })),
  }
}
