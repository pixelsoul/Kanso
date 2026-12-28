import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { archivePath } from "@/features/archive/archive-path"

/**
 * Goes on to the archive if the page was opened for a card that is there. A card that is archived
 * while its board is open just closes.
 */
export function useArchivedLink(boardId: string, cardId: string | null) {
  const router = useRouter()
  const [linkedCardId] = useState(cardId)
  useEffect(() => {
    if (linkedCardId) router.replace(archivePath(boardId, { cardId: linkedCardId }))
  }, [router, boardId, linkedCardId])
}
