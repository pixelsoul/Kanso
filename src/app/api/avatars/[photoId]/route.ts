import { z } from "zod"
import { photoType } from "@/features/avatars/photo"
import { getPhoto } from "@/features/avatars/queries"
import { getSession } from "@/lib/session"

export async function GET(_request: Request, { params }: RouteContext<"/api/avatars/[photoId]">) {
  if (!(await getSession())) return new Response("Not signed in", { status: 401 })

  const { photoId } = await params
  const photo = z.uuid().safeParse(photoId).success ? await getPhoto(photoId) : null
  const type = photo && photoType(photo)
  if (!photo || !type) return new Response("Not found", { status: 404 })

  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      // A new photo gets a new address, so this one never changes.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  })
}
