"use client"

import { useState } from "react"
import { format, parseISO } from "date-fns"
import { ListPopoverContent } from "@/components/shared/list-popover-content"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import type { DueCard } from "../queries"
import { DueCardLink } from "./due-card-link"

type DayMenuProps = { day: string; cards: DueCard[]; hiddenCount: number }

/** Opens every card of a day that has more than the calendar shows. */
export function DayMenu({ day, cards, hiddenCount }: DayMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const title = format(parseISO(day), "EEEE, MMMM d")

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="rounded-lg px-2 py-1.5 text-left text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted aria-expanded:text-foreground @[8rem]:px-3">
        +{hiddenCount} more
        <span className="sr-only"> on {title}</span>
      </PopoverTrigger>
      <ListPopoverContent title={title} onFollow={() => setIsOpen(false)} className="w-96">
        <ul className="@container grid grid-cols-1 gap-2.5">
          {cards.map((card) => (
            <li key={card.id}>
              <DueCardLink card={card} />
            </li>
          ))}
        </ul>
      </ListPopoverContent>
    </Popover>
  )
}
