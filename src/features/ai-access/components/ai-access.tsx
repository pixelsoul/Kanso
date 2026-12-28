import { SettingsSection } from "@/components/shared/settings-section"
import { APP_NAME } from "@/lib/app"
import { listAccessKeys } from "../queries"
import { AccessKeyItem } from "./access-key-item"
import { ConnectAppButton } from "./connect-app-button"

/** The AI apps someone has connected to their account. */
export async function AiAccess({ userId }: { userId: string }) {
  const keys = await listAccessKeys(userId)
  return (
    <SettingsSection
      title="AI apps"
      description={`Let an AI app such as Claude work with your boards. It reaches only what you can reach in ${APP_NAME}, and can't delete anything.`}
      action={<ConnectAppButton />}
    >
      {keys.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {keys.map((key) => (
            <AccessKeyItem key={key.id} accessKey={key} />
          ))}
        </ul>
      )}
    </SettingsSection>
  )
}
