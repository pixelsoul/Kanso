import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { Button } from "@/components/ui/button"
import { ActivityFilters } from "@/features/activity/components/activity-filters"
import { ActivityList } from "@/features/activity/components/activity-list"
import { activityPath, parseFilter } from "@/features/activity/filter"
import { listActivity } from "@/features/activity/queries"
import { listBoardSummaries } from "@/features/boards/queries"
import { listMembers } from "@/features/members/queries"
import { loadProject } from "@/features/projects/load-project"

type Props = PageProps<"/projects/[projectId]/activity">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params
  return { title: `${(await loadProject(projectId)).name} activity` }
}

export default function ActivityPage(props: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Activity {...props} />
    </Suspense>
  )
}

/** Only what the filters need: the rest, such as email addresses, stays on the server. */
const toOption = ({ id, name }: { id: string; name: string }) => ({ id, name })

async function Activity({ params, searchParams }: Props) {
  const { projectId } = await params
  const { name, key } = await loadProject(projectId)
  const filter = parseFilter(await searchParams)
  const [{ entries, hasMore }, boards, members] = await Promise.all([
    listActivity(projectId, filter),
    listBoardSummaries([projectId]),
    listMembers(projectId),
  ])

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-page py-8 sm:py-12">
      <BreadcrumbTitle parent={{ href: `/projects/${projectId}`, name }} title="Activity" />
      <ActivityFilters
        projectId={projectId}
        filter={filter}
        boards={boards.map(toOption)}
        members={members.map(toOption)}
      />
      {entries.length > 0 ? (
        <ActivityList entries={entries} projectKey={key} />
      ) : (
        <p className="text-muted-foreground">
          Nothing here yet. Activity is kept from the moment this server started recording it.
        </p>
      )}
      <div className="flex gap-3">
        {filter.before && (
          <Button variant="outline" asChild>
            <Link href={activityPath(projectId, { ...filter, before: undefined })}>
              Back to newest
            </Link>
          </Button>
        )}
        {hasMore && (
          <Button variant="outline" asChild>
            <Link href={activityPath(projectId, { ...filter, before: entries.at(-1)?.id })}>
              Older activity
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}
