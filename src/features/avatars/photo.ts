/** Photos are made this size in the browser: sharp at the largest size shown, and small to store. */
export const PHOTO_SIZE = 256

/** Well above what a photo of that size needs. */
export const MAX_PHOTO_BYTES = 400_000

export const photoPath = (photoId: string) => `/api/avatars/${photoId}`

const startsWith = (bytes: Uint8Array, text: string, offset = 0) =>
  Array.from(text).every((character, index) => bytes[offset + index] === character.charCodeAt(0))

/** Looks at the content itself, because the type that comes with an upload can't be trusted. */
export function photoType(bytes: Uint8Array) {
  if (startsWith(bytes, "RIFF") && startsWith(bytes, "WEBP", 8)) return "image/webp"
  // Some browsers can't make WebP files and send PNG instead.
  if (startsWith(bytes, "\x89PNG\r\n\x1a\n")) return "image/png"
  return null
}
