import { maxFileBytes } from "@/features/attachments/limits"
import { FILE_NAME_HEADER } from "@/features/attachments/paths"
import { uploadSchema } from "@/features/attachments/schemas"
import { createAttachment } from "@/features/attachments/service"
import { formatSize } from "@/features/attachments/format-size"
import { AppError } from "@/lib/errors"
import { getSession } from "@/lib/session"

const failure = (status: number, error: string) => Response.json({ error }, { status })

/** Not a server action, because those hold the whole file in memory and can't report progress. */
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/cards/[cardId]/attachments">,
) {
  const session = await getSession()
  if (!session) return failure(401, "Your session has ended. Please sign in again.")

  const parsed = uploadSchema.safeParse({ ...(await params), name: fileName(request) })
  if (!parsed.success) return failure(400, parsed.error.issues[0].message)
  if (!request.body) return failure(400, "That file is empty.")
  if (Number(request.headers.get("Content-Length")) > maxFileBytes()) {
    return failure(413, `Files can be at most ${formatSize(maxFileBytes())}.`)
  }

  try {
    await createAttachment(session.user.id, parsed.data, request.body)
    return new Response(null, { status: 201 })
  } catch (error) {
    if (error instanceof AppError) return failure(400, error.message)
    // Also when someone closes the page halfway, which needs no attention.
    if (!request.signal.aborted) console.error("[attachments]", error)
    return failure(500, "Something went wrong. Please try again.")
  }
}

function fileName(request: Request) {
  try {
    return decodeURIComponent(request.headers.get(FILE_NAME_HEADER) ?? "")
  } catch {
    return ""
  }
}
