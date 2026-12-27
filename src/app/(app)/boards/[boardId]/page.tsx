import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache, Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { maxFileBytes } from "@/features/attachments/limits"
import { BoardMenu } from "@/features/boards/components/board-menu"
import { BoardView } from "@/features/boards/components/board-view"
import { getBoard } from "@/features/boards/queries"
import { requireBoard } from "@/features/projects/access"
import { defaultAssignee } from "@/features/server-settings/default-assignee"
import { listOwnTemplateNames } from "@/features/templates/queries"
import { orNotFound } from "@/lib/page"
import { requireUser } from "@/lib/session"

type Props = PageProps<"/boards/[boardId]">

/** Cached per request, because the title and the page both need the board. */
const loadBoard = cache(async (boardId: string) => {
  const user = await requireUser()
  await orNotFound(boardId, () => requireBoard(user.id, boardId))
  return (await getBoard(boardId)) ?? notFound()
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { boardId } = await params
  return { title: (await loadBoard(boardId)).name }
}

export default function BoardPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BoardContent params={params} />
    </Suspense>
  )
}

async function BoardContent({ params }: Pick<Props, "params">) {
  const { boardId } = await params
  const [board, user] = await Promise.all([loadBoard(boardId), requireUser()])
  const [defaultAssigneeId, templates] = await Promise.all([
    defaultAssignee(user.id),
    listOwnTemplateNames(user.id),
  ])

  return (
    <BoardView
      board={board}
      defaultAssigneeId={defaultAssigneeId}
      maxFileBytes={maxFileBytes()}
      title={
        <div className="flex min-w-0 items-center gap-2">
          <BreadcrumbTitle
            parent={{ href: `/projects/${board.project.id}`, name: board.project.name }}
            title={board.name}
          />
          <BoardMenu board={board} templates={templates} />
        </div>
      }
    />
  )
}
