"use client"

import type { ReactElement } from "react"
import { ExternalLink, Maximize2 } from "lucide-react"
import { MenuItem, MenuSeparator } from "@/components/shared/menu-parts"
import { RightClickMenu } from "@/components/shared/right-click-menu"
import { useBoard, type ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { cardPath } from "../card-path"
import { useCardManagement } from "../use-card-management"
import { CardChoices } from "./card-choices"

type CardRightClickMenuProps = {
  card: CardData
  column: ColumnSummary
  onOpen: () => void
  children: ReactElement
}

/** The most used parts of an open card, without opening it. */
export function CardRightClickMenu({ card, column, onOpen, children }: CardRightClickMenuProps) {
  const { boardId } = useBoard()
  const { items, confirmation } = useCardManagement(card)
  return (
    <>
      <RightClickMenu
        items={
          <>
            <MenuItem onSelect={onOpen}>
              <Maximize2 /> Open card
            </MenuItem>
            <MenuItem asChild>
              <a href={cardPath(boardId, card.id)} target="_blank" rel="noopener">
                <ExternalLink /> Open in new tab
              </a>
            </MenuItem>
            <MenuSeparator />
            <CardChoices card={card} column={column} />
            <MenuSeparator />
            {items}
          </>
        }
      >
        {children}
      </RightClickMenu>
      {confirmation}
    </>
  )
}
