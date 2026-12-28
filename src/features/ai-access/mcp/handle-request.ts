import { createMcpHandler } from "@modelcontextprotocol/server"
import { findKeyHolder } from "../queries"
import { createServer } from "./server"

/**
 * Answers an AI app. The key in the request is the only thing that gives access: cookies are
 * ignored, so a website someone visits can't use their session.
 */
export async function handleRequest(request: Request) {
  const [, key] = request.headers.get("authorization")?.match(/^Bearer +(\S+)$/i) ?? []
  const holder = key ? await findKeyHolder(key) : null
  if (!holder) {
    return Response.json(
      { error: "This access key is missing or doesn't work any more." },
      { status: 401, headers: { "WWW-Authenticate": "Bearer" } },
    )
  }
  return createMcpHandler(() => createServer(holder)).fetch(request)
}
