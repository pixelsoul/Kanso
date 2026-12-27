import { Hint } from "@/components/shared/hint"
import type { AvatarUser } from "../appearance"
import { UserAvatar } from "./user-avatar"

const MAX_SHOWN = 5

const listNames = (members: AvatarUser[]) => members.map((member) => member.name).join(", ")

/** Avatars of the people in a project. Hidden on phones, where the name needs the room. */
export function MemberAvatars({ members }: { members: AvatarUser[] }) {
  const shown = members.slice(0, MAX_SHOWN)
  const others = members.slice(MAX_SHOWN)
  return (
    <div className="hidden items-center gap-1 sm:flex">
      <span className="sr-only">Members: {listNames(members)}</span>
      {shown.map((member) => (
        <Hint key={member.id} text={member.name}>
          <span>
            <UserAvatar user={member} />
          </span>
        </Hint>
      ))}
      {others.length > 0 && (
        <Hint text={listNames(others)}>
          <span aria-hidden className="pl-1 text-xs text-muted-foreground">
            +{others.length}
          </span>
        </Hint>
      )}
    </div>
  )
}
