import { eq } from "drizzle-orm"
import { db } from "@/db"
import { avatar } from "@/db/schema"

/** What's needed to draw an avatar. The photo itself is loaded separately, by its address. */
export const AVATAR_COLUMNS = { color: true, photoId: true } as const

/** For `with` in a query: a person as an avatar and their name need them. */
export const PERSON = {
  columns: { id: true, name: true },
  with: { avatar: { columns: AVATAR_COLUMNS } },
} as const

export async function getAvatar(userId: string) {
  const found = await db.query.avatar.findFirst({
    columns: AVATAR_COLUMNS,
    where: eq(avatar.userId, userId),
  })
  return found ?? null
}

export async function getPhoto(photoId: string) {
  const found = await db.query.avatar.findFirst({
    columns: { photo: true },
    where: eq(avatar.photoId, photoId),
  })
  return found?.photo ?? null
}
