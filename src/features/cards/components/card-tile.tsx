"use client"

import { useMemo } from "react"
import { useBoard } from "@/features/boards/components/board-context"
import type { CardData } from "@/features/boards/queries"
import { LabelBadge } from "@/features/labels/components/label-badge"
import { toExcerpt } from "@/features/rich-text/plain-text"
import { cn } from "@/lib/utils"
import { CardTileFooter } from "./card-tile-footer"
import { PriorityTag } from "./priority-tag"

type CardTileProps = { card: CardData; isDone: boolean; className?: string }

/**
 * How a card looks on the board. Every card has the same order, so the eye knows where to look:
 * what it is, what it is about, how it's tagged, then the details. It knows nothing about dragging or opening.
 */
export function CardTile({ card, isDone, className }: CardTileProps) {
  return (
    <article
      className={cn("grid gap-4 rounded-xl border bg-card p-5 text-card-foreground", className)}
    >
      <div className="grid gap-3">
        <p className="leading-snug font-medium break-words">{card.title}</p>
        {!isDone && <DescriptionPreview description={card.description} />}
        <CardTags card={card} />
      </div>
      <CardTileFooter card={card} isDone={isDone} />
    </article>
  )
}

/** The first two lines, unless the board hides descriptions. */
function DescriptionPreview({ description }: Pick<CardData, "description">) {
  const { showDescriptions } = useBoard()
  const excerpt = useMemo(
    () => (showDescriptions ? toExcerpt(description) : ""),
    [showDescriptions, description],
  )
  if (!excerpt) return null

  return (
    <p className="line-clamp-2 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
      {excerpt}
    </p>
  )
}

function CardTags({ card }: Pick<CardTileProps, "card">) {
  const { labels } = useBoard()
  const attachedIds = new Set(card.cardLabels.map((cardLabel) => cardLabel.labelId))
  if (card.priority === "none" && attachedIds.size === 0) return null

  return (
    <div className="flex flex-wrap gap-1.5">
      {card.priority !== "none" && <PriorityTag priority={card.priority} />}
      {labels
        .filter((label) => attachedIds.has(label.id))
        .map((label) => (
          <LabelBadge key={label.id} label={label} />
        ))}
    </div>
  )
}
