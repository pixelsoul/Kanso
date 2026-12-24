"use client"

import { format } from "date-fns"
import { UserPlus } from "lucide-react"
import { CopyField } from "@/components/shared/copy-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { createInvite, deleteInvite } from "../actions"

type InviteLinkProps = {
  projectId: string
  /** Null until an admin creates one, and again after it expires. */
  invite: { url: string; expiresAt: Date } | null
  areSignUpsOff: boolean
}

export function InviteLink({ projectId, invite, areSignUpsOff }: InviteLinkProps) {
  const create = useAction(createInvite)
  const remove = useAction(deleteInvite)

  if (!invite) {
    return (
      <Button
        variant="outline"
        className="justify-self-start"
        disabled={create.isPending}
        onClick={() => create.run({ projectId })}
      >
        <UserPlus /> Create invite link
      </Button>
    )
  }

  return (
    <div className="grid min-w-0 gap-4 rounded-xl border p-5">
      <CopyField label="Invite link" value={invite.url} />
      <p className="text-sm text-muted-foreground">
        Send this to the people you want in this project. Anyone with the link can join until{" "}
        {/* The browser's time zone can differ from the server's. */}
        <span suppressHydrationWarning>{format(invite.expiresAt, "MMMM d")}</span>.
        {areSignUpsOff &&
          " New accounts are turned off on this server, so it only works for people who already have one."}
      </p>
      <Button
        variant="outline"
        className="justify-self-start"
        disabled={remove.isPending}
        onClick={() => remove.run({ projectId })}
      >
        Turn off link
      </Button>
    </div>
  )
}
