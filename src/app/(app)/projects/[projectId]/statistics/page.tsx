import type { Metadata } from "next"
import { Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { listMembers } from "@/features/members/queries"
import { loadProject } from "@/features/projects/load-project"
import { StatisticsView } from "@/features/statistics/components/statistics-view"
import { listBoardOutlines, listCardFacts } from "@/features/statistics/queries"

type Props = PageProps<"/projects/[projectId]/statistics">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params
  return { title: `${(await loadProject(projectId)).name} statistics` }
}

export default function StatisticsPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Statistics params={params} />
    </Suspense>
  )
}

async function Statistics({ params }: Pick<Props, "params">) {
  const { projectId } = await params
  const { name } = await loadProject(projectId)
  const [cards, boards, members] = await Promise.all([
    listCardFacts(projectId),
    listBoardOutlines(projectId),
    listMembers(projectId),
  ])

  return (
    <div className="flex w-full flex-col gap-8 px-page py-8 sm:py-12">
      <BreadcrumbTitle parent={{ href: `/projects/${projectId}`, name }} title="Statistics" />
      <StatisticsView
        cards={cards}
        boards={boards}
        // The rest, such as email addresses, stays on the server.
        people={members.map(({ id, name, avatar }) => ({ id, name, avatar }))}
      />
    </div>
  )
}
