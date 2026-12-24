import { connection } from "next/server"
import { SettingsSection } from "@/components/shared/settings-section"
import { env } from "@/lib/env"
import { requireUser } from "@/lib/session"
import { joinPath } from "../invite-path"
import { getInvite, listMembers } from "../queries"
import { InviteLink } from "./invite-link"
import { MemberRow, type MemberRowData } from "./member-row"

/** Only for people in the project: this does not check access. */
export async function MembersSection({ projectId, isAdmin }: { projectId: string; isAdmin: boolean }) {
  await connection()
  const [user, members, invite] = await Promise.all([
    requireUser(),
    listMembers(projectId),
    isAdmin ? getInvite(projectId) : null,
  ])
  // Email addresses help admins recognize people. They aren't sent to anyone else.
  const rows = members.map(({ email, ...member }): MemberRowData =>
    isAdmin ? { ...member, email } : member,
  )

  return (
    <SettingsSection
      title="Members"
      description="Everyone here can see and change the project's boards. Admins also manage members and settings."
    >
      <ul className="divide-y rounded-xl border">
        {rows.map((member) => (
          <MemberRow
            key={member.id}
            projectId={projectId}
            member={member}
            isSelf={member.id === user.id}
            canManage={isAdmin}
          />
        ))}
      </ul>
      {isAdmin && (
        <InviteLink
          projectId={projectId}
          invite={
            invite && {
              url: new URL(joinPath(invite.token), env.APP_URL).href,
              expiresAt: invite.expiresAt,
            }
          }
          areSignUpsOff={env.DISABLE_SIGNUPS}
        />
      )}
    </SettingsSection>
  )
}
