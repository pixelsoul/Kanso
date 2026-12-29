"use client"

import { Palette } from "lucide-react"
import { MenuRadioGroup, MenuRadioItem, Submenu } from "@/components/shared/menu-parts"
import { LABEL_COLOR_CLASSES, LABEL_COLORS, type LabelColor } from "@/features/labels/colors"
import { cn } from "@/lib/utils"

type ColumnColorMenuProps = { value: LabelColor; onChange: (color: LabelColor) => void }

export function ColumnColorMenu({ value, onChange }: ColumnColorMenuProps) {
  return (
    <Submenu
      label={
        <>
          <Palette /> Color
        </>
      }
    >
      <MenuRadioGroup value={value} onValueChange={(color) => onChange(color as LabelColor)}>
        {LABEL_COLORS.map((color) => (
          <MenuRadioItem key={color} value={color} className="capitalize">
            <span
              aria-hidden
              className={cn("size-3 rounded-full", LABEL_COLOR_CLASSES[color].swatch)}
            />
            {color}
          </MenuRadioItem>
        ))}
      </MenuRadioGroup>
    </Submenu>
  )
}
