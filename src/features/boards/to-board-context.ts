import type { BoardContextValue } from "./components/board-context"
import type { BoardSetup } from "./queries"

export type BoardExtras = Pick<BoardContextValue, "defaultAssigneeId" | "maxFileBytes">

/** What cards need to know of their board. */
export const toBoardContext = (
  { id, project, columns, showDescriptions }: BoardSetup,
  extras: BoardExtras,
): BoardContextValue => ({
  boardId: id,
  projectId: project.id,
  projectKey: project.key,
  labels: project.labels,
  members: project.members.map((member) => member.user),
  columns: columns.map(({ id, name, color, isDone }) => ({ id, name, color, isDone })),
  showDescriptions,
  ...extras,
})
