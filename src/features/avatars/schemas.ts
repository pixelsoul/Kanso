import { z } from "zod"
import { LABEL_COLORS } from "@/features/labels/colors"
import { MAX_PHOTO_BYTES } from "./photo"

export const setAvatarColorSchema = z.object({ color: z.enum(LABEL_COLORS) })
export const setAvatarPhotoSchema = z.object({
  photo: z.file().max(MAX_PHOTO_BYTES, "That picture is too large."),
})
