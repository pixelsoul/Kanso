import type { Metadata } from "next"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { YourWork } from "@/features/cards/components/your-work"
import { listAssignedCards } from "@/features/cards/queries"
import { Greeting } from "@/features/projects/components/greeting"
import { ProjectSection } from "@/features/projects/components/project-section"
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

  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-page py-8 sm:py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_3fr]">
        <Greeting name={user.name} hasProjects={hasProjects} />
        {hasProjects && <YourWork cards={assignedCards} />}
      </div>
      {projects.map((project) => (
        <ProjectSection key={project.id} project={project} />
      ))}
    </div>
  )
}
