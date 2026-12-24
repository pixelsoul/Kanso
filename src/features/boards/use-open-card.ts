"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { CARD_PARAM } from "@/features/cards/card-path"

/**
 * Keeps the open card in the address, so it can be linked to and the back button closes it. The
 * board already has the card's data, so the address changes without asking the server.
 */
export function useOpenCard() {
  const pathname = usePathname()
  const openCardId = useSearchParams().get(CARD_PARAM)

  return {
    openCardId,
    openCard: (cardId: string) => window.history.pushState(null, "", `${pathname}?${CARD_PARAM}=${cardId}`),
    closeCard: () => window.history.pushState(null, "", pathname),
  }
}
