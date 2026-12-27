"use client"

import { Palette } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { NAV_LABEL, NAV_ROW } from "@/features/navigation/nav-row"
import { PALETTES } from "../palettes"
import { usePalette } from "../use-palette"
import { ModeSwitch } from "./mode-switch"
import { PaletteOption } from "./palette-option"

/** Two separate choices: light or dark, and which colors. Every palette has both versions. */
export function ThemePicker() {
  const { palette: current, setPalette } = usePalette()
  return (
    <Popover>
      <Hint text="Theme" side="right" onlyIfCut>
        <PopoverTrigger asChild>
          <button type="button" className={NAV_ROW}>
            <Palette />
            <span className={NAV_LABEL}>Theme</span>
          </button>
        </PopoverTrigger>
      </Hint>
      <PopoverContent align="start" aria-label="Theme" className="w-80">
        <ModeSwitch />
        <div role="group" aria-label="Colors" className="grid grid-cols-3 gap-3">
          {PALETTES.map((palette) => (
            <PaletteOption
              key={palette.id}
              palette={palette}
              isSelected={palette.id === current}
              onSelect={() => setPalette(palette.id)}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
