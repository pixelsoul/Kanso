import { z } from "zod"

/** Ids only, latest first. The server adds the names, so they are never out of date. */
const viewedSchema = z.object({ cards: z.array(z.uuid()), boards: z.array(z.uuid()) })
export type Viewed = z.output<typeof viewedSchema>

const STORAGE_KEY = "viewed"
/** More than are shown, because some may be gone by then. */
const MAX_KEPT = 12

const NOTHING: Viewed = { cards: [], boards: [] }

type Place = { boardId?: string; cardId?: string }

/** The board and card that an address shows. Pages below a board, such as its archive, show no board. */
export function viewedAt(pathname: string, cardId: string | null): Place {
  const [, section, boardId, page] = pathname.split("/")
  if (section !== "boards") return {}
  return { boardId: page ? undefined : boardId, cardId: cardId ?? undefined }
}

const putFirst = (ids: string[], id?: string) =>
  id ? [id, ...ids.filter((other) => other !== id)].slice(0, MAX_KEPT) : ids

export const addViewed = (viewed: Viewed, { boardId, cardId }: Place) => ({
  cards: putFirst(viewed.cards, cardId),
  boards: putFirst(viewed.boards, boardId),
})

export function readViewed(): Viewed {
  try {
    return viewedSchema.parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? ""))
  } catch {
    // Nothing kept yet, or storage is blocked.
    return NOTHING
  }
}

export function saveViewed(viewed: Viewed) {
  // An address can hold anything, and one bad id would spoil the whole list.
  if (!viewedSchema.safeParse(viewed).success) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(viewed))
  } catch {
    // Storage can be blocked; search then works without recent items.
  }
}
