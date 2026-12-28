import { isEmailOn } from "@/features/email/queries"
import { getUnconfirmedEmail } from "../queries"
import { SendLinkButton } from "./send-link-button"

/** Reminds someone to confirm their address, for as long as that is still to be done. */
export async function UnconfirmedEmail({ userId }: { userId: string }) {
  if (!(await isEmailOn())) return null
  const unconfirmed = await getUnconfirmedEmail(userId)
  if (!unconfirmed) return null
  const { email, isNew } = unconfirmed
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="grid min-w-0 gap-1">
        <p className="font-medium">{isNew ? "Confirm your new address" : "Confirm your address"}</p>
        <p className="text-sm break-words text-muted-foreground">
          {isNew
            ? `Open the link we sent to ${email}. Until then, your address stays the same.`
            : `Open the link we send to ${email}, so you can get back in if you forget your password.`}
        </p>
      </div>
      <SendLinkButton />
    </div>
  )
}
