import type { AvatarUser } from "../appearance"
import { UserAvatar } from "./user-avatar"

const MAX_SHOWN = 5

/** Avatars of the people in a project. Hidden on phones, where the name needs the room. */
export function MemberAvatars({ members }: { members: AvatarUser[] }) {
  const names = members.map((member) => member.name).join(", ")
  const hidden = members.length - MAX_SHOWN
  return (
    <div title={names} className="hidden items-center gap-1 sm:flex">
      <span className="sr-only">Members: {names}</span>
      {members.slice(0, MAX_SHOWN).map((member) => (
        <UserAvatar key={member.id} user={member} />
      ))}
      {hidden > 0 && (
        <span aria-hidden className="pl-1 text-xs text-muted-foreground">
          +{hidden}
        </span>
      )}
    </div>
  )
}
