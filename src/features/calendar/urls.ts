import { cardPath } from "@/features/cards/card-path"
import { env } from "@/lib/env"

export const feedUrl = (token: string) => new URL(`/api/calendar/${token}/feed.ics`, env.APP_URL).href

export const cardUrl = (boardId: string, cardId: string) =>
  new URL(cardPath(boardId, cardId), env.APP_URL).href
