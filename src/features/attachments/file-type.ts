export type FileKind = "image" | "video" | "pdf" | "other"

type FileType = { kind: FileKind; contentType: string }

/**
 * The files a browser may show inside the app. Anything else is only ever downloaded, because a web
 * page or an SVG could run code as the person who opens it. So don't add those here.
 */
const SHOWN_TYPES: Record<string, FileType> = {
  avif: { kind: "image", contentType: "image/avif" },
  gif: { kind: "image", contentType: "image/gif" },
  jpeg: { kind: "image", contentType: "image/jpeg" },
  jpg: { kind: "image", contentType: "image/jpeg" },
  png: { kind: "image", contentType: "image/png" },
  webp: { kind: "image", contentType: "image/webp" },
  m4v: { kind: "video", contentType: "video/mp4" },
  mov: { kind: "video", contentType: "video/quicktime" },
  mp4: { kind: "video", contentType: "video/mp4" },
  webm: { kind: "video", contentType: "video/webm" },
  pdf: { kind: "pdf", contentType: "application/pdf" },
}

const DOWNLOADED: FileType = { kind: "other", contentType: "application/octet-stream" }

/** Goes by the end of the name, as browsers don't always know the type of a file. */
export function fileType(name: string): FileType {
  const extension = name.slice(name.lastIndexOf(".") + 1).toLowerCase()
  return Object.hasOwn(SHOWN_TYPES, extension) ? SHOWN_TYPES[extension] : DOWNLOADED
}
