import type { Metadata } from "next"
import { Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { AutomationItem } from "@/features/automations/components/automation-item"
import { NewAutomationButton } from "@/features/automations/components/new-automation-button"
import { getRuleOptions, listAutomations } from "@/features/automations/queries"
import { loadBoardFields } from "@/features/boards/load-board"
import { getServerSettings } from "@/features/server-settings/queries"

type Props = PageProps<"/boards/[boardId]/automations">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { boardId } = await params
  return { title: `${(await loadBoardFields(boardId)).name} automations` }
}

export default function AutomationsPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Automations params={params} />
    </Suspense>
  )
}

async function Automations({ params }: Pick<Props, "params">) {
  const { boardId } = await params
  const board = await loadBoardFields(boardId)
  const [automations, options, { timeZone }] = await Promise.all([
    listAutomations(boardId),
    getRuleOptions(board),
    getServerSettings(),
  ])

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-page py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <BreadcrumbTitle
          parent={{ href: `/boards/${boardId}`, name: board.name }}
          title="Automations"
        />
        <NewAutomationButton boardId={boardId} options={options} timeZone={timeZone} />
      </div>
      <p className="max-w-2xl leading-relaxed text-muted-foreground">
        Rules that work on this board&apos;s cards by themselves, such as &ldquo;When a card moves
        to Review, assign it to Anna&rdquo;. What a rule does never sets off another rule.
      </p>
      {automations.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {automations.map((automation) => (
            <AutomationItem
              key={automation.id}
              automation={automation}
              options={options}
              timeZone={timeZone}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
