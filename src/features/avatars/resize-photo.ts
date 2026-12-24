import { PHOTO_SIZE } from "./photo"

/**
 * Cuts the middle square out of a picture and makes it small, in the browser. Large pictures
 * upload quickly this way, and details such as where one was taken never leave the device.
 */
export async function resizePhoto(file: File) {
  const picture = await createImageBitmap(file)
  const side = Math.min(picture.width, picture.height)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = PHOTO_SIZE

  const context = canvas.getContext("2d")
  if (!context) throw new Error("This browser can't draw pictures.")
  context.imageSmoothingQuality = "high"
  context.drawImage(
    picture,
    (picture.width - side) / 2,
    (picture.height - side) / 2,
    side,
    side,
    0,
    0,
    PHOTO_SIZE,
    PHOTO_SIZE,
  )
  picture.close()

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.9))
  if (!blob) throw new Error("The picture couldn't be saved.")
  return new File([blob], "avatar", { type: blob.type })
}
