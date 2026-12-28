import { SettingsSection } from "@/components/shared/settings-section"
import { isEmailOn } from "@/features/email/queries"
import { listNotificationChoices } from "../queries"
import { ChoiceSwitches } from "./choice-switches"

/** Only shown where it makes a difference: when the server sends email at all. */
export async function NotificationChoices({ userId, email }: { userId: string; email: string }) {
  if (!(await isEmailOn())) return null
  const choices = await listNotificationChoices(userId)
  if (choices.length === 0) return null
  return (
    <SettingsSection
      title="Email notifications"
      description={`Sent to ${email}. You never get one for what you do yourself.`}
    >
      <ChoiceSwitches choices={choices} />
    </SettingsSection>
  )
}
