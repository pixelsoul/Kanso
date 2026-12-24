"use client"

import type { Palette } from "../palettes"

type PaletteOptionProps = { palette: Palette; isSelected: boolean; onSelect: () => void }

export function PaletteOption({ palette, isSelected, onSelect }: PaletteOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="grid gap-1 rounded-lg p-1 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:text-foreground aria-pressed:ring-2 aria-pressed:ring-primary"
    >
      <BoardPreview paletteId={palette.id} />
      {palette.name}
    </button>
  )
}

/** A tiny board drawn in the palette's own colors, following the current light or dark mode. */
function BoardPreview({ paletteId }: { paletteId: Palette["id"] }) {
  return (
    <span
      aria-hidden
      data-palette={paletteId}
      className="flex h-12 gap-1 rounded-md border bg-background p-1.5"
    >
      <span className="flex flex-1 flex-col gap-1 rounded-sm bg-lane p-1">
        <span className="h-2 rounded-xs border bg-card" />
        <span className="h-2 rounded-xs border bg-card" />
      </span>
      <span className="flex flex-1 flex-col gap-1 rounded-sm bg-lane p-1">
        <span className="h-2 rounded-xs bg-primary" />
      </span>
    </span>
  )
}
