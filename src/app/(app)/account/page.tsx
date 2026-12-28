import type { Metadata } from "next"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { SettingsSection } from "@/components/shared/settings-section"
import { AiAccess } from "@/features/ai-access/components/ai-access"
import { ChangePasswordForm } from "@/features/auth/components/change-password-form"
import { EmailAddress } from "@/features/auth/components/email-address"
import { RenameUserForm } from "@/features/auth/components/rename-user-form"
import { AvatarSettings } from "@/features/avatars/components/avatar-settings"
import { loadCurrentUser } from "@/features/avatars/load-current-user"
import { NotificationChoices } from "@/features/notifications/components/notification-choices"

export const metadata: Metadata = { title: "Your account" }

export default function AccountPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Account />
    </Suspense>
  )
}

async function Account() {
  const { email, ...user } = await loadCurrentUser()
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-page py-8 sm:py-12">
      <div className="grid gap-1">
        <h1 className="truncate text-3xl font-semibold">{user.name}</h1>
        <p className="truncate text-muted-foreground">{email}</p>
      </div>
      <SettingsSection title="Avatar" description="Shown in the menu and next to your comments.">
        <AvatarSettings user={user} />
      </SettingsSection>
      <SettingsSection title="Your name" description="How you appear to the people in your projects.">
        <RenameUserForm name={user.name} />
      </SettingsSection>
      <EmailAddress userId={user.id} email={email} />
      <NotificationChoices userId={user.id} email={email} />
      <AiAccess userId={user.id} />
      <SettingsSection title="Password" description="Changing it signs you out on your other devices.">
        <ChangePasswordForm email={email} />
      </SettingsSection>
    </div>
  )
}
