"use client"

import { Palette } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { PALETTES } from "../palettes"
import { usePalette } from "../use-palette"
import { ModeSwitch } from "./mode-switch"
import { PaletteOption } from "./palette-option"

/** Two separate choices: light or dark, and which colors. Every palette has both versions. */
export function ThemePicker() {
  const { palette: current, setPalette } = usePalette()
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Theme" title="Theme">
          <Palette className="size-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Theme" className="w-80">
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
