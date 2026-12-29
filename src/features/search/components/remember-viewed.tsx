"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { CARD_PARAM } from "@/features/cards/card-path"
import { addViewed, readViewed, saveViewed, viewedAt } from "../viewed"

/** Notes which boards and cards are opened, on any page, for the search window to list. */
export function RememberViewed() {
  const pathname = usePathname()
  const cardId = useSearchParams().get(CARD_PARAM)
  useEffect(() => {
    saveViewed(addViewed(readViewed(), viewedAt(pathname, cardId)))
  }, [pathname, cardId])
  return null
}
