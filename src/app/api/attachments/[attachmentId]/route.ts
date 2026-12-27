import { parseRange } from "@/features/attachments/byte-range"
import { fileType } from "@/features/attachments/file-type"
import { readFile } from "@/features/attachments/storage"
import { requireAttachment } from "@/features/projects/access"
import { contentDisposition } from "@/lib/content-disposition"
import { NotFoundError } from "@/lib/errors"
import { getSession } from "@/lib/session"
import { isUuid } from "@/lib/validation"

const notFound = () => new Response("Not found", { status: 404 })

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/attachments/[attachmentId]">,
) {
  const session = await getSession()
  if (!session) return new Response("Not signed in", { status: 401 })

  const { attachmentId } = await params
  if (!isUuid(attachmentId)) return notFound()
  try {
    return await respond(request, await requireAttachment(session.user.id, attachmentId))
  } catch (error) {
    if (error instanceof NotFoundError) return notFound()
    throw error
  }
}

type Attachment = Awaited<ReturnType<typeof requireAttachment>>

async function respond(request: Request, { id, name, size }: Attachment) {
  // A file never changes, but the browser asks each time, as people can lose access to a project.
  const etag = `"${id}"`
  const caching = { ETag: etag, "Cache-Control": "private, no-cache" }
  if (request.headers.get("If-None-Match") === etag) {
    return new Response(null, { status: 304, headers: caching })
  }

  const range = parseRange(request.headers.get("Range"), size)
  if (range === "invalid") {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } })
  }

  const { kind, contentType } = fileType(name)
  const isSaving = kind === "other" || new URL(request.url).searchParams.has("download")
  return new Response(await readFile(id, range), {
    status: range ? 206 : 200,
    headers: {
      ...caching,
      "Accept-Ranges": "bytes",
      "Content-Type": contentType,
      "Content-Length": String(range ? range.end - range.start + 1 : size),
      ...(range && { "Content-Range": `bytes ${range.start}-${range.end}/${size}` }),
      "Content-Disposition": contentDisposition(isSaving ? "attachment" : "inline", name),
      // Together with the short list of types above, keeps uploads from running as part of the app.
      "X-Content-Type-Options": "nosniff",
    },
  })
}
