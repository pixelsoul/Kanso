import type { Metadata } from "next"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { YourWork } from "@/features/cards/components/your-work"
import { listAssignedCards } from "@/features/cards/queries"
import { Greeting } from "@/features/projects/components/greeting"
import { ProjectList } from "@/features/projects/components/project-list"
import { listProjects } from "@/features/projects/queries"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Home" }

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Home />
    </Suspense>
  )
}

async function Home() {
  const user = await requireUser()
  const [projects, assignedCards] = await Promise.all([
    listProjects(user.id),
    listAssignedCards(user.id),
  ])
  const hasProjects = projects.length > 0
  const favorites = projects.filter((project) => project.isFavorite)
  const others = projects.filter((project) => !project.isFavorite)

  if (!hasProjects) {
    return (
      <div className="px-page py-8 sm:py-12">
        <Greeting name={user.name} hasProjects={false} />
      </div>
    )
  }

  return (
    // Wide screens show the user's work in a sidebar that scrolls by itself. On phones the wrapper
    // of the other two parts disappears, so the work can sit between them.
    <div className="flex flex-col lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="contents lg:relative lg:block lg:overflow-y-auto">
        <div className="px-page py-8 sm:py-12">
          <Greeting name={user.name} hasProjects />
        </div>
        <div className="order-1 grid grid-cols-1 gap-14 px-page py-8 lg:pt-0 lg:pb-12">
          {favorites.length > 0 && <ProjectList key="favorites" projects={favorites} />}
          {others.length > 0 && <ProjectList key="others" projects={others} />}
        </div>
      </div>
      <aside className="relative max-h-96 shrink-0 overflow-y-auto border-y bg-lane/40 px-page py-8 lg:max-h-none lg:border-y-0 lg:border-l lg:px-6 2xl:px-8">
        <YourWork cards={assignedCards} />
      </aside>
    </div>
  )
}
