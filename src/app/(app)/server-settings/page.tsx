import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { SettingsSection } from "@/components/shared/settings-section"
import { isServerAdmin } from "@/features/projects/access"
import { AssignCardsSwitch } from "@/features/server-settings/components/assign-cards-switch"
import { getServerSettings } from "@/features/server-settings/queries"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "Server settings" }

export default function ServerSettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServerSettings />
    </Suspense>
  )
}

async function ServerSettings() {
  const user = await requireUser()
  if (!(await isServerAdmin(user.id))) notFound()
  const { assignCardsToCreator } = await getServerSettings()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-page py-8 sm:py-12">
      <div className="grid gap-1">
        <h1 className="text-3xl font-semibold">Server settings</h1>
        <p className="text-muted-foreground">These apply to every project on this server.</p>
      </div>
      <SettingsSection title="Cards">
        <AssignCardsSwitch isOn={assignCardsToCreator} />
      </SettingsSection>
    </div>
  )
}
