"use client"

import { useId } from "react"
import { cn } from "@/lib/utils"
import { LABEL_COLOR_CLASSES, LABEL_COLORS, type LabelColor } from "../colors"

type ColorPickerProps = { value: LabelColor; onChange: (color: LabelColor) => void }

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const name = useId()
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">Color</legend>
      {LABEL_COLORS.map((color) => (
        <label
          key={color}
          title={color}
          className={cn(
            "size-6 cursor-pointer rounded-full outline-offset-2 has-checked:outline-2 has-checked:outline-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring",
            LABEL_COLOR_CLASSES[color].swatch,
          )}
        >
          <input
            type="radio"
            name={name}
            value={color}
            aria-label={color}
            checked={color === value}
            onChange={() => onChange(color)}
            className="sr-only"
          />
        </label>
      ))}
    </fieldset>
  )
}
