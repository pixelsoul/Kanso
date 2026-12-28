import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { SettingsSection } from "@/components/shared/settings-section"
import { EmailSection } from "@/features/email/components/email-section"
import { getEmailSetup } from "@/features/email/queries"
import { RuleList } from "@/features/notifications/components/rule-list"
import { getNotificationRules } from "@/features/notifications/queries"
import { isServerAdmin } from "@/features/projects/access"
import { AssignCardsSwitch } from "@/features/server-settings/components/assign-cards-switch"
import { TimeZoneField } from "@/features/server-settings/components/time-zone-field"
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
  const [{ assignCardsToCreator, timeZone }, email, rules] = await Promise.all([
    getServerSettings(),
    getEmailSetup(),
    getNotificationRules(),
  ])

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-page py-8 sm:py-12">
      <div className="grid gap-1">
        <h1 className="text-3xl font-semibold">Server settings</h1>
        <p className="text-muted-foreground">These apply to every project on this server.</p>
      </div>
      <SettingsSection title="Cards">
        <AssignCardsSwitch isOn={assignCardsToCreator} />
        <TimeZoneField timeZone={timeZone} zones={Intl.supportedValuesOf("timeZone")} />
      </SettingsSection>
      <EmailSection setup={email} />
      {email && (
        <SettingsSection
          title="Notifications"
          description="People can change their own in their account, except for what is never sent."
        >
          <RuleList rules={rules} />
        </SettingsSection>
      )}
    </div>
  )
}
