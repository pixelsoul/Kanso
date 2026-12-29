import { z } from "zod"
import type { Viewed } from "./viewed"

export const MAX_TEXT = 200
const PATH = "/api/search"

const ids = z.array(z.uuid()).max(20)
const requestSchema = z.object({ text: z.string().trim().max(MAX_TEXT), cards: ids, boards: ids })

/** Without a text, it asks for what was viewed last. */
export function searchUrl(text: string, viewed: Viewed) {
  const query = new URLSearchParams()
  if (text) query.set("text", text)
  else {
    viewed.cards.forEach((id) => query.append("card", id))
    viewed.boards.forEach((id) => query.append("board", id))
  }
  return `${PATH}?${query}`
}

export const parseSearchUrl = (url: string) => {
  const { searchParams } = new URL(url)
  return requestSchema.safeParse({
    text: searchParams.get("text") ?? "",
    cards: searchParams.getAll("card"),
    boards: searchParams.getAll("board"),
  })
}
