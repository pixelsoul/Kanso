import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { Button } from "@/components/ui/button"
import { archivePath, parseArchiveView } from "@/features/archive/archive-path"
import { archivesByItself } from "@/features/archive/archive-rule"
import { ArchiveRulePanel } from "@/features/archive/components/archive-rule-panel"
import { ArchiveSearch } from "@/features/archive/components/archive-search"
import { ArchivedCardDialog } from "@/features/archive/components/archived-card-dialog"
import { ArchivedCardRow } from "@/features/archive/components/archived-card-row"
import { listArchivedCards } from "@/features/archive/queries"
import { maxFileBytes } from "@/features/attachments/limits"
import { describeRule } from "@/features/automations/describe"
import { getRuleOptions, listAutomations } from "@/features/automations/queries"
import { loadBoardFields } from "@/features/boards/load-board"
import { getArchivedCard, getBoardSetup } from "@/features/boards/queries"
import { isUuid } from "@/lib/validation"

type Props = PageProps<"/boards/[boardId]/archive">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { boardId } = await params
  return { title: `${(await loadBoardFields(boardId)).name} archive` }
}

export default function ArchivePage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Archive {...props} />
    </Suspense>
  )
}

async function Archive({ params, searchParams }: Props) {
  const { boardId } = await params
  const board = await loadBoardFields(boardId)
  const { cardId, ...view } = parseArchiveView(await searchParams)
  const [{ cards, hasMore }, rules] = await Promise.all([
    listArchivedCards(boardId, view),
    describeArchiveRules(board),
  ])

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-page py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <BreadcrumbTitle
          parent={{ href: `/boards/${boardId}`, name: board.name }}
          title="Archive"
        />
        <ArchiveSearch boardId={boardId} text={view.text} />
      </div>
      <ArchiveRulePanel boardId={boardId} rules={rules} />
      {cards.length > 0 ? (
        <ul className="divide-y rounded-xl border">
          {cards.map((card) => (
            <ArchivedCardRow
              key={card.id}
              card={card}
              href={archivePath(boardId, { ...view, cardId: card.id })}
            />
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          {view.text
            ? "No archived cards match your search."
            : "Nothing here yet. Archived cards leave the board, but keep everything on them."}
        </p>
      )}
      <div className="flex gap-3">
        {view.page > 1 && (
          <Button variant="outline" asChild>
            <Link href={archivePath(boardId, { ...view, page: view.page - 1 })}>Newer</Link>
          </Button>
        )}
        {hasMore && (
          <Button variant="outline" asChild>
            <Link href={archivePath(boardId, { ...view, page: view.page + 1 })}>Older</Link>
          </Button>
        )}
      </div>
      {cardId && isUuid(cardId) && (
        <OpenCard boardId={boardId} cardId={cardId} closeHref={archivePath(boardId, view)} />
      )}
    </div>
  )
}

async function describeArchiveRules(board: { id: string; projectId: string }) {
  const rules = (await listAutomations(board.id)).filter(archivesByItself)
  if (rules.length === 0) return []
  const options = await getRuleOptions(board)
  return rules.map((rule) => `${describeRule(rule, options)}${rule.isOn ? "" : " (turned off)"}`)
}

type OpenCardProps = { boardId: string; cardId: string; closeHref: string }

async function OpenCard({ boardId, cardId, closeHref }: OpenCardProps) {
  const [board, card] = await Promise.all([
    getBoardSetup(boardId),
    getArchivedCard(boardId, cardId),
  ])
  if (!board) notFound()
  // It may have been restored or deleted since.
  if (!card) return null
  return (
    <ArchivedCardDialog
      board={board}
      card={card}
      extras={{ defaultAssigneeId: null, maxFileBytes: maxFileBytes() }}
      closeHref={closeHref}
    />
  )
}
