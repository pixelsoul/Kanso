import { listRecent, searchEverything } from "@/features/search/queries"
import { parseSearchUrl } from "@/features/search/request"
import { getSession } from "@/lib/session"

/** Not a server action: those wait for each other and reload the page, but this runs while typing. */
export async function GET(request: Request) {
  const session = await getSession()
  if (!session) return new Response("Not signed in", { status: 401 })

  const parsed = parseSearchUrl(request.url)
  if (!parsed.success) return new Response("Invalid search", { status: 400 })

  const { text, ...viewed } = parsed.data
  const results = await (text
    ? searchEverything(session.user.id, text)
    : listRecent(session.user.id, viewed))
  return Response.json(results, { headers: { "Cache-Control": "private, no-store" } })
}
