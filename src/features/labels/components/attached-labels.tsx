"use client"

import type { ReactNode } from "react"
import { useBoard } from "@/features/boards/components/board-context"
import { LabelBadge } from "./label-badge"

type AttachedLabelsProps = { labelIds: string[]; children?: ReactNode }

/** The given labels in a row, followed by any controls. */
export function AttachedLabels({ labelIds, children }: AttachedLabelsProps) {
  const { labels } = useBoard()
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {labels
        .filter((label) => labelIds.includes(label.id))
        .map((label) => (
          <LabelBadge key={label.id} label={label} />
        ))}
      {children}
    </div>
  )
}
