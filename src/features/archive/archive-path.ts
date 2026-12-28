import { CARD_PARAM } from "@/features/cards/card-path"

export const TEXT_PARAM = "q"
export const PAGE_PARAM = "page"

type ArchiveView = { cardId?: string; text?: string; page?: number }

/** The archive of a board, with a card open if there is one. */
export function archivePath(boardId: string, { cardId, text, page }: ArchiveView = {}) {
  const query = new URLSearchParams()
  if (text) query.set(TEXT_PARAM, text)
  if (page && page > 1) query.set(PAGE_PARAM, `${page}`)
  if (cardId) query.set(CARD_PARAM, cardId)
  return `/boards/${boardId}/archive${query.size > 0 ? `?${query}` : ""}`
}

type Params = Record<string, string | string[] | undefined>

/** Reads the view from the address. Anything malformed is left out. */
export function parseArchiveView(params: Params) {
  const read = (name: string) => {
    const value = params[name]
    return typeof value === "string" ? value.trim() : ""
  }
  const page = read(PAGE_PARAM)
  return {
    cardId: read(CARD_PARAM) || undefined,
    text: read(TEXT_PARAM).slice(0, 200) || undefined,
    page: /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1,
  }
}
