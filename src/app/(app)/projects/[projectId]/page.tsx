import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { ChartColumn, History, Settings } from "lucide-react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { Button } from "@/components/ui/button"
import { activityPath } from "@/features/activity/filter"
import { BoardList } from "@/features/boards/components/board-list"
import { listBoardSummaries } from "@/features/boards/queries"
import { loadProject } from "@/features/projects/load-project"
import { statisticsPath } from "@/features/statistics/statistics-path"
import { TemplatesProvider } from "@/features/templates/components/templates-context"
import { listTemplates } from "@/features/templates/queries"
import { ImportBoardButton } from "@/features/transfer/components/import-board-button"
import { requireUser } from "@/lib/session"

type Props = PageProps<"/projects/[projectId]">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params
  return { title: (await loadProject(projectId)).name }
}

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProjectContent params={params} />
    </Suspense>
  )
}

async function ProjectContent({ params }: Pick<Props, "params">) {
  const { projectId } = await params
  const [project, user] = await Promise.all([loadProject(projectId), requireUser()])
  const [boards, templates] = await Promise.all([
    listBoardSummaries([project.id]),
    listTemplates(user.id),
  ])

  return (
    <div className="flex w-full flex-col gap-8 px-page py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4">
        <h1 className="min-w-0 truncate text-3xl font-semibold">{project.name}</h1>
        <div className="flex flex-wrap gap-3">
          <ImportBoardButton projectId={project.id} />
          <Button variant="outline" asChild>
            <Link href={statisticsPath(project.id)}>
              <ChartColumn /> Statistics
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={activityPath(project.id)}>
              <History /> Activity
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/projects/${project.id}/settings`}>
              <Settings /> Settings
            </Link>
          </Button>
        </div>
      </div>
      <TemplatesProvider templates={templates}>
        <BoardList projectId={project.id} boards={boards} />
      </TemplatesProvider>
    </div>
  )
}
