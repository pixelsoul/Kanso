import { randomUUID } from "node:crypto"
import type { z } from "zod"
import { db } from "@/db"
import { avatar } from "@/db/schema"
import { AppError } from "@/lib/errors"
import { photoType } from "./photo"
import type { setAvatarColorSchema, setAvatarPhotoSchema } from "./schemas"

// An avatar belongs to the signed-in user alone, so these need no project access check.

export const setAvatarColor = (userId: string, input: z.output<typeof setAvatarColorSchema>) =>
  saveAvatar(userId, { color: input.color })

export async function setAvatarPhoto(
  userId: string,
  input: z.output<typeof setAvatarPhotoSchema>,
) {
  const photo = new Uint8Array(await input.photo.arrayBuffer())
  if (!photoType(photo)) throw new AppError("That file isn't a picture we can use.")
  await saveAvatar(userId, { photo, photoId: randomUUID() })
}

export const deleteAvatarPhoto = (userId: string) =>
  saveAvatar(userId, { photo: null, photoId: null })

async function saveAvatar(userId: string, changes: Partial<typeof avatar.$inferInsert>) {
  await db
    .insert(avatar)
    .values({ ...changes, userId })
    .onConflictDoUpdate({ target: avatar.userId, set: changes })
}
