import { z } from "zod"
import { fileName } from "@/features/transfer/export-path"
import { exportBoard, exportProject } from "@/features/transfer/export-service"
import { writeFile } from "@/features/transfer/file"
import { CONTENTS } from "@/features/transfer/format"
import { contentDisposition } from "@/lib/content-disposition"
import { NotFoundError } from "@/lib/errors"
import { getSession } from "@/lib/session"

const requestSchema = z.object({
  kind: z.enum(["project", "board"]),
  id: z.uuid(),
  content: z.enum(CONTENTS),
})

const notFound = () => new Response("Not found", { status: 404 })

export async function GET(request: Request, { params }: RouteContext<"/api/export/[kind]/[id]">) {
  const session = await getSession()
  if (!session) return new Response("Not signed in", { status: 401 })

  const content = new URL(request.url).searchParams.get("content")
  const parsed = requestSchema.safeParse({ ...(await params), content })
  if (!parsed.success) return notFound()

  try {
    return await download(session.user.id, parsed.data)
  } catch (error) {
    if (error instanceof NotFoundError) return notFound()
    throw error
  }
}

async function download(userId: string, { kind, id, content }: z.output<typeof requestSchema>) {
  const transfer = await (kind === "project" ? exportProject : exportBoard)(userId, id, content)
  const { name } = transfer.kind === "project" ? transfer.project : transfer.board
  const { bytes, extension, type } = writeFile(transfer, content)
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": type,
      "Content-Disposition": contentDisposition("attachment", fileName(name, content, extension)),
      "Cache-Control": "private, no-store",
    },
  })
}
