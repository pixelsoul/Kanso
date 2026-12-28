import type { Metadata } from "next"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { UnconfirmedEmail } from "@/features/auth/components/unconfirmed-email"
import { Greeting } from "@/features/projects/components/greeting"
import { ProjectList } from "@/features/projects/components/project-list"
import { listProjects } from "@/features/projects/queries"
import { TemplatesProvider } from "@/features/templates/components/templates-context"
import { listTemplates } from "@/features/templates/queries"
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
  const [projects, templates] = await Promise.all([listProjects(user.id), listTemplates(user.id)])
  const favorites = projects.filter((project) => project.isFavorite)
  const others = projects.filter((project) => !project.isFavorite)

  return (
    <div className="grid grid-cols-1 gap-14 px-page py-8 sm:py-12">
      <Greeting name={user.name} hasProjects={projects.length > 0} />
      <UnconfirmedEmail userId={user.id} />
      <TemplatesProvider templates={templates}>
        {favorites.length > 0 && <ProjectList key="favorites" projects={favorites} />}
        {others.length > 0 && <ProjectList key="others" projects={others} />}
      </TemplatesProvider>
    </div>
  )
}
