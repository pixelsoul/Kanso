"use client"

import { MoreHorizontal } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { CardData } from "@/features/boards/queries"
import { useCardManagement } from "../use-card-management"

/** The "…" menu of an open card. */
export function CardMenu({ card, onClose }: { card: CardData; onClose: () => void }) {
  const { items, confirmation, isPending } = useCardManagement(card, onClose)
  return (
    <>
      <DropdownMenu>
        <Hint text="Options">
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Card options" disabled={isPending}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
        </Hint>
        <DropdownMenuContent align="end" className="w-auto min-w-48">
          {items}
        </DropdownMenuContent>
      </DropdownMenu>
      {confirmation}
    </>
  )
}
