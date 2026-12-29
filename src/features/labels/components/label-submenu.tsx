"use client"

import { Tag } from "lucide-react"
import { MenuCheckboxItem, Submenu } from "@/components/shared/menu-parts"
import { useBoard } from "@/features/boards/components/board-context"
import type { LabelData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { setCardLabel } from "../actions"
import { LabelBadge } from "./label-badge"

/** The labels of a card in a menu, which stays open to tick several. */
export function LabelSubmenu({ cardId, labelIds }: { cardId: string; labelIds: string[] }) {
  const { labels } = useBoard()
  return (
    <Submenu
      disabled={labels.length === 0}
      label={
        <>
          <Tag /> {labels.length === 0 ? "No labels yet" : "Labels"}
        </>
      }
    >
      {labels.map((label) => (
        <LabelItem
          key={label.id}
          cardId={cardId}
          label={label}
          isAttached={labelIds.includes(label.id)}
        />
      ))}
    </Submenu>
  )
}

type LabelItemProps = { cardId: string; label: LabelData; isAttached: boolean }

function LabelItem({ cardId, label, isAttached }: LabelItemProps) {
  const { run, isPending } = useAction(setCardLabel)
  return (
    <MenuCheckboxItem
      // While saving, show the state it is changing to.
      checked={isPending ? !isAttached : isAttached}
      onSelect={(event) => {
        event.preventDefault()
        if (!isPending) run({ cardId, labelId: label.id, attached: !isAttached })
      }}
    >
      <LabelBadge label={label} />
    </MenuCheckboxItem>
  )
}
