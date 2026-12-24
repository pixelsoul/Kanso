"use client"

import { ColorPicker } from "@/features/labels/components/color-picker"
import { useAction } from "@/hooks/use-action"
import { setAvatarColor } from "../actions"
import { avatarColor, type AvatarUser } from "../appearance"
import { PhotoButtons } from "./photo-buttons"
import { UserAvatar } from "./user-avatar"

/** Every change is saved right away, so the preview is simply the current avatar. */
export function AvatarSettings({ user }: { user: AvatarUser }) {
  const { run } = useAction(setAvatarColor)
  const hasPhoto = Boolean(user.avatar?.photoId)
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
      <UserAvatar user={user} className="size-24 text-3xl" />
      <div className="grid gap-5">
        <PhotoButtons hasPhoto={hasPhoto} />
        {!hasPhoto && (
          <ColorPicker value={avatarColor(user)} onChange={(color) => run({ color })} />
        )}
      </div>
    </div>
  )
}
