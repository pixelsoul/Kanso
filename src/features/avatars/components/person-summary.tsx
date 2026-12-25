import type { AvatarUser } from "../appearance"
import { UserAvatar } from "./user-avatar"

type PersonSummaryProps = { person: AvatarUser & { email?: string }; isSelf: boolean }

/** Who someone is, at the start of a row in a list of people. */
export function PersonSummary({ person, isSelf }: PersonSummaryProps) {
  return (
    <>
      <UserAvatar user={person} />
      <div className="min-w-0">
        <p className="truncate font-medium">
          {person.name}
          {isSelf && <span className="font-normal text-muted-foreground"> (you)</span>}
        </p>
        {person.email && <p className="truncate text-sm text-muted-foreground">{person.email}</p>}
      </div>
    </>
  )
}
