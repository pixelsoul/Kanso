"use client"

import { useState } from "react"
import { Hint } from "@/components/shared/hint"
import { ListPopoverContent } from "@/components/shared/list-popover-content"
import { buttonVariants } from "@/components/ui/button"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { NAV_LABEL, NAV_ROW } from "@/features/navigation/nav-row"
import { useAction } from "@/hooks/use-action"
import { useToday } from "@/hooks/use-today"
import { cn } from "@/lib/utils"
import { markCardsSeen } from "../actions"
import type { CardListItem } from "../queries"
import { WorkCount } from "./work-count"
import { WorkIcon } from "./work-icon"
import { YourWork } from "./your-work"

type WorkMenuProps = {
  cards: CardListItem[]
  /** `row` is for the nav, where there is room for the name. */
  variant?: "icon" | "row"
}

/** What the user has to do, in a popover that every page can open. */
export function WorkMenu({ cards, variant = "icon" }: WorkMenuProps) {
  const today = useToday()
  const { run } = useAction(markCardsSeen)
  const [isOpen, setIsOpen] = useState(false)
  /** Stays as it was on opening, so the cards remain marked while the user looks at them. */
  const [newIds, setNewIds] = useState<ReadonlySet<string>>(new Set())

  const unseen = cards.filter((card) => card.isNew)
  const overdue = cards.filter((card) => today && card.dueDate && card.dueDate < today).length
  const isRow = variant === "row"
  const name = [
    "Your work",
    overdue > 0 && `${overdue} overdue`,
    unseen.length > 0 && `${unseen.length} new`,
  ]
    .filter(Boolean)
    .join(", ")

  function changeOpen(open: boolean) {
    setIsOpen(open)
    if (!open) return
    const cardIds = unseen.map((card) => card.id)
    setNewIds(new Set(cardIds))
    if (cardIds.length > 0) run({ cardIds })
  }

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <Hint text={name} side={isRow ? "right" : "bottom"} onlyIfCut={isRow}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={name}
            className={
              isRow
                ? cn(NAV_ROW, "aria-expanded:bg-muted aria-expanded:text-foreground")
                : buttonVariants({ variant: "ghost", size: "icon" })
            }
          >
            <WorkIcon overdue={overdue} unseen={unseen.length} isRow={isRow} />
            {isRow && (
              <>
                <span className={NAV_LABEL}>Your work</span>
                <WorkCount overdue={overdue} unseen={unseen.length} />
              </>
            )}
          </button>
        </PopoverTrigger>
      </Hint>
      <ListPopoverContent
        title="Your work"
        side={isRow ? "right" : "bottom"}
        align={isRow ? "start" : "end"}
        sideOffset={isRow ? 20 : 8}
        className="w-104"
        onFollow={() => setIsOpen(false)}
      >
        <div className="grid grid-cols-1 gap-8">
          {today && <YourWork cards={cards} today={today} newIds={newIds} />}
        </div>
      </ListPopoverContent>
    </Popover>
  )
}
