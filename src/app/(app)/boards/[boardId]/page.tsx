import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache, Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { maxFileBytes } from "@/features/attachments/limits"
import { BoardMenu } from "@/features/boards/components/board-menu"
import { BoardView } from "@/features/boards/components/board-view"
import { getArchivedCard, getBoard } from "@/features/boards/queries"
import { CARD_PARAM } from "@/features/cards/card-path"
import { requireBoard } from "@/features/projects/access"
import { defaultAssignee } from "@/features/server-settings/default-assignee"
import { listOwnTemplateNames } from "@/features/templates/queries"
import { orNotFound } from "@/lib/page"
import { requireUser } from "@/lib/session"
import { isUuid } from "@/lib/validation"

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

export default function BoardPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BoardContent {...props} />
    </Suspense>
  )
}

async function BoardContent({ params, searchParams }: Props) {
  const { boardId } = await params
  const [board, user] = await Promise.all([loadBoard(boardId), requireUser()])
  const { [CARD_PARAM]: cardId } = await searchParams
  const [defaultAssigneeId, templates, isCardArchived] = await Promise.all([
    defaultAssignee(user.id),
    listOwnTemplateNames(user.id),
    isArchived(boardId, cardId),
  ])

  return (
    <BoardView
      board={board}
      defaultAssigneeId={defaultAssigneeId}
      maxFileBytes={maxFileBytes()}
      isCardArchived={isCardArchived}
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

async function isArchived(boardId: string, cardId: string | string[] | undefined) {
  if (typeof cardId !== "string" || !isUuid(cardId)) return false
  return Boolean(await getArchivedCard(boardId, cardId))
}
