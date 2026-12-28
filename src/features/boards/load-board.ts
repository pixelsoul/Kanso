import { cache } from "react"
import { requireBoard } from "@/features/projects/access"
import { orNotFound } from "@/lib/page"
import { requireUser } from "@/lib/session"

/** For pages: the board's own fields. Cached per request, as titles need it too. */
export const loadBoardFields = cache(async (boardId: string) => {
  const user = await requireUser()
  return orNotFound(boardId, () => requireBoard(user.id, boardId))
})
