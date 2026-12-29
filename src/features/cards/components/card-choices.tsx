"use client"

import type { ReactNode } from "react"
import { CalendarDays, CircleUser, Columns3, Flag } from "lucide-react"
import { MenuRadioGroup, MenuRadioItem, Submenu } from "@/components/shared/menu-parts"
import { useBoard, type ColumnSummary } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { LabelSubmenu } from "@/features/labels/components/label-submenu"
import { useAction } from "@/hooks/use-action"
import { useToday } from "@/hooks/use-today"
import { moveCard, updateCard } from "../actions"
import { dueDateChoices } from "../due-date-choices"
import { PRIORITIES, PRIORITY_DISPLAY, type Priority } from "../priorities"
import { Member } from "./assignee-select"
import { ColumnName } from "./column-select"

const NONE = "none"

/** The details of a card that are picked, as submenus. Every change is saved right away. */
export function CardChoices({ card, column }: { card: CardData; column: ColumnSummary }) {
  const { columns, members } = useBoard()
  const today = useToday()
  const { run: move } = useAction(moveCard)
  const { run: update } = useAction(updateCard)
  const cardId = card.id

  return (
    <>
      <ChoiceSubmenu
        icon={<Columns3 />}
        name="Move to"
        value={column.id}
        onChange={(columnId) => move({ cardId, columnId, beforeCardId: null })}
      >
        {columns.map((option) => (
          <MenuRadioItem key={option.id} value={option.id}>
            <ColumnName column={option} />
          </MenuRadioItem>
        ))}
      </ChoiceSubmenu>
      <ChoiceSubmenu
        icon={<CircleUser />}
        name="Assign to"
        value={card.assigneeId ?? NONE}
        onChange={(id) => update({ cardId, assigneeId: id === NONE ? null : id })}
      >
        <MenuRadioItem value={NONE}>Nobody</MenuRadioItem>
        {members.map((member) => (
          <MenuRadioItem key={member.id} value={member.id}>
            <Member member={member} />
          </MenuRadioItem>
        ))}
      </ChoiceSubmenu>
      <ChoiceSubmenu
        icon={<Flag />}
        name="Priority"
        value={card.priority}
        onChange={(priority) => update({ cardId, priority: priority as Priority })}
      >
        {PRIORITIES.map((priority) => (
          <MenuRadioItem key={priority} value={priority}>
            <Flag aria-hidden className={PRIORITY_DISPLAY[priority].className} />
            {PRIORITY_DISPLAY[priority].label}
          </MenuRadioItem>
        ))}
      </ChoiceSubmenu>
      <LabelSubmenu cardId={cardId} labelIds={card.cardLabels.map(({ labelId }) => labelId)} />
      <ChoiceSubmenu
        icon={<CalendarDays />}
        name="Due date"
        value={card.dueDate ?? NONE}
        onChange={(day) => update({ cardId, dueDate: day === NONE ? null : day })}
      >
        {today &&
          dueDateChoices(today, card.dueDate).map(({ name, day, text }) => (
            <MenuRadioItem key={name} value={day}>
              {name} <span className="ml-auto pl-6 text-muted-foreground">{text}</span>
            </MenuRadioItem>
          ))}
        <MenuRadioItem value={NONE}>No due date</MenuRadioItem>
      </ChoiceSubmenu>
    </>
  )
}

type ChoiceSubmenuProps = {
  icon: ReactNode
  name: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}

function ChoiceSubmenu({ icon, name, value, onChange, children }: ChoiceSubmenuProps) {
  return (
    <Submenu
      label={
        <>
          {icon} {name}
        </>
      }
    >
      <MenuRadioGroup
        value={value}
        // Choosing the current one again would move the card to the end of its column.
        onValueChange={(chosen) => chosen !== value && onChange(chosen)}
      >
        {children}
      </MenuRadioGroup>
    </Submenu>
  )
}
