import { asc, eq } from "drizzle-orm"
import { db } from "@/db"
import { automation, boardColumn, label, projectMember, user } from "@/db/schema"
import type { RuleOptions } from "./rule-options"

/** Call `requireBoard` first: this does not check access. */
export async function listAutomations(boardId: string) {
  return db.query.automation.findMany({
    where: eq(automation.boardId, boardId),
    columns: { id: true, trigger: true, conditions: true, actions: true, isOn: true },
    orderBy: asc(automation.createdAt),
  })
}

/** Call `requireBoard` first: this does not check access. */
export async function getRuleOptions(board: {
  id: string
  projectId: string
}): Promise<RuleOptions> {
  const [columns, labels, members] = await Promise.all([
    db
      .select({ id: boardColumn.id, name: boardColumn.name })
      .from(boardColumn)
      .where(eq(boardColumn.boardId, board.id))
      .orderBy(asc(boardColumn.position)),
    db
      .select({ id: label.id, name: label.name })
      .from(label)
      .where(eq(label.projectId, board.projectId))
      .orderBy(asc(label.name)),
    db
      .select({ id: user.id, name: user.name })
      .from(projectMember)
      .innerJoin(user, eq(user.id, projectMember.userId))
      .where(eq(projectMember.projectId, board.projectId))
      .orderBy(asc(user.name)),
  ])
  return { columns, labels, members }
}

export type Automation = Awaited<ReturnType<typeof listAutomations>>[number]
