import { getFeed } from "@/features/calendar/feed"

/** Calendar apps can't sign in, so the secret token in the address stands in for a session. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/calendar/[token]/feed.ics">,
) {
  const { token } = await params
  const calendar = await getFeed(token)
  if (!calendar) return new Response("Not found", { status: 404 })
  return new Response(calendar, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "private, no-store",
    },
  })
}
