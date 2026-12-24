import { User } from "lucide-react"
import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { cn } from "@/lib/utils"
import { avatarColor, initials, type AvatarUser } from "../appearance"
import { photoPath } from "../photo"

type UserAvatarProps = {
  /** Null when the account was deleted. */
  user: AvatarUser | null
  className?: string
}

/** Only decoration: show or announce the person's name next to it. */
export function UserAvatar({ user, className }: UserAvatarProps) {
  const color = user ? avatarColor(user) : "gray"
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold select-none",
        LABEL_COLOR_CLASSES[color].badge,
        className,
      )}
    >
      <AvatarContent user={user} />
    </span>
  )
}

function AvatarContent({ user }: Pick<UserAvatarProps, "user">) {
  if (user?.avatar?.photoId) {
    // Already small, and only for people who are signed in, so there is nothing to optimize.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photoPath(user.avatar.photoId)} alt="" className="size-full object-cover" />
  }
  return (user && initials(user.name)) || <User className="size-1/2" />
}
