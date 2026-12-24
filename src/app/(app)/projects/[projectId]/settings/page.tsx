import type { Metadata } from "next"
import { Suspense } from "react"
import { BreadcrumbTitle } from "@/components/shared/breadcrumb-title"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { SettingsSection } from "@/components/shared/settings-section"
import { LabelManager } from "@/features/labels/components/label-manager"
import { MembersSection } from "@/features/members/components/members-section"
import { DeleteProjectButton } from "@/features/projects/components/delete-project-button"
import { RenameProjectForm } from "@/features/projects/components/rename-project-form"
import { loadProject } from "@/features/projects/load-project"
import { listLabelsWithUsage } from "@/features/projects/queries"
import { ExportProjectButton } from "@/features/transfer/components/export-project-button"

type Props = PageProps<"/projects/[projectId]/settings">

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params
  return { title: `${(await loadProject(projectId)).name} settings` }
}

export default function ProjectSettingsPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProjectSettings params={params} />
    </Suspense>
  )
}

async function ProjectSettings({ params }: Pick<Props, "params">) {
  const { projectId } = await params
  const { name, isAdmin } = await loadProject(projectId)
  const labels = await listLabelsWithUsage(projectId)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-page py-8 sm:py-12">
      <BreadcrumbTitle parent={{ href: `/projects/${projectId}`, name }} title="Settings" />
      {isAdmin && (
        <SettingsSection title="General">
          <RenameProjectForm projectId={projectId} name={name} />
        </SettingsSection>
      )}
      <MembersSection projectId={projectId} isAdmin={isAdmin} />
      <LabelManager projectId={projectId} labels={labels} />
      <SettingsSection
        title="Export project"
        description="Download it as a full copy, or as a template without cards."
        action={<ExportProjectButton projectId={projectId} name={name} />}
      />
      {isAdmin && (
        <SettingsSection
          title="Delete project"
          description="Permanently deletes its boards, cards and labels."
          action={<DeleteProjectButton projectId={projectId} name={name} />}
        />
      )}
    </div>
  )
}
