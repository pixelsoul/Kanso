import { SettingsSection } from "@/components/shared/settings-section"
import { isEmailOn } from "@/features/email/queries"
import { ChangeEmailButton } from "./change-email-button"
import { UnconfirmedEmail } from "./unconfirmed-email"

/** Changing an address takes an email to the new one, so without email there is nothing to do here. */
export async function EmailAddress({ userId, email }: { userId: string; email: string }) {
  if (!(await isEmailOn())) return null
  return (
    <SettingsSection
      title="Email address"
      description={`You sign in with ${email}.`}
      action={<ChangeEmailButton />}
    >
      <UnconfirmedEmail userId={userId} />
    </SettingsSection>
  )
}
