import { asc, eq, type SQL } from "drizzle-orm"
import { db } from "@/db"
import { AN_AUTOMATION } from "@/features/activity/who-did"
import { board, boardColumn, card, comment, project, subtask } from "@/db/schema"
import { requireBoard, requireProject } from "@/features/projects/access"
import { NotFoundError } from "@/lib/errors"
import { FORMAT, FORMAT_VERSION, type Content, type TransferBoard, type TransferOf } from "./format"

const HEADER = { format: FORMAT, version: FORMAT_VERSION } as const

export async function exportProject(
  userId: string,
  projectId: string,
  content: Content,
): Promise<TransferOf<"project">> {
  await requireProject(userId, projectId)
  const [found, boards] = await Promise.all([
    db.query.project.findFirst({
      where: eq(project.id, projectId),
      columns: { name: true, key: true },
      with: { labels: { columns: { name: true, color: true } } },
    }),
    loadBoards(eq(board.projectId, projectId)),
  ])
  if (!found) throw new NotFoundError("Project")
  const { labels, ...details } = found
  return {
    ...HEADER,
    kind: "project",
    project: details,
    labels,
    boards: boards.map((loaded) => toTransfer(loaded, content)),
  }
}

/** Takes along only the labels its cards use, as the others belong to the rest of the project. */
export async function exportBoard(
  userId: string,
  boardId: string,
  content: Content,
): Promise<TransferOf<"board">> {
  await requireBoard(userId, boardId)
  const [found] = await loadBoards(eq(board.id, boardId))
  if (!found) throw new NotFoundError("Board")
  const used = found.columns.flatMap((column) =>
    column.cards.flatMap((card) => card.cardLabels.map(({ label }) => label)),
  )
  const labels = [...new Map(used.map((label) => [label.name, label])).values()]
  return { ...HEADER, kind: "board", labels, board: toTransfer(found, content) }
}

const NAME = { columns: { name: true } } as const

const loadBoards = (where: SQL) =>
  db.query.board.findMany({
    where,
    columns: { name: true, showDescriptions: true },
    orderBy: asc(board.createdAt),
    with: {
      columns: {
        columns: { name: true, color: true, isDone: true },
        orderBy: asc(boardColumn.position),
        with: {
          cards: {
            columns: {
              number: true,
              title: true,
              description: true,
              priority: true,
              dueDate: true,
              doneAt: true,
              archivedAt: true,
            },
            orderBy: asc(card.position),
            with: {
              assignee: NAME,
              cardLabels: {
                columns: {},
                with: { label: { columns: { name: true, color: true } } },
              },
              subtasks: {
                columns: { title: true, isDone: true },
                orderBy: asc(subtask.createdAt),
              },
              comments: {
                columns: { body: true, authorName: true, isAutomatic: true, createdAt: true },
                with: { author: NAME },
                orderBy: asc(comment.createdAt),
              },
            },
          },
        },
      },
    },
  })

type LoadedBoard = Awaited<ReturnType<typeof loadBoards>>[number]
type LoadedCard = LoadedBoard["columns"][number]["cards"][number]

function toTransfer({ columns, ...details }: LoadedBoard, content: Content): TransferBoard {
  return {
    ...details,
    columns: columns.map(({ cards, ...column }) => ({
      ...column,
      cards: content === "full" ? cards.map(toTransferCard) : [],
    })),
  }
}

function toTransferCard({
  assignee,
  cardLabels,
  comments,
  doneAt,
  archivedAt,
  ...details
}: LoadedCard) {
  return {
    ...details,
    doneAt: doneAt?.toISOString() ?? null,
    archivedAt: archivedAt?.toISOString() ?? null,
    assignee: assignee?.name ?? null,
    labels: cardLabels.map(({ label }) => label.name),
    comments: comments.map(({ isAutomatic, author, authorName, body, createdAt }) => ({
      author: isAutomatic ? AN_AUTOMATION : (author?.name ?? authorName),
      body,
      createdAt: createdAt.toISOString(),
    })),
  }
}
