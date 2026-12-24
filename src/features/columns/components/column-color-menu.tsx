"use client"

import { Palette } from "lucide-react"
import {
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import { LABEL_COLOR_CLASSES, LABEL_COLORS, type LabelColor } from "@/features/labels/colors"
import { cn } from "@/lib/utils"

type ColumnColorMenuProps = { value: LabelColor; onChange: (color: LabelColor) => void }

export function ColumnColorMenu({ value, onChange }: ColumnColorMenuProps) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Palette /> Color
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(color) => onChange(color as LabelColor)}
          >
            {LABEL_COLORS.map((color) => (
              <DropdownMenuRadioItem key={color} value={color} className="capitalize">
                <span
                  aria-hidden
                  className={cn("size-3 rounded-full", LABEL_COLOR_CLASSES[color].swatch)}
                />
                {color}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  )
}
