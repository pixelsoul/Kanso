"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "@teispace/next-themes"
import { Button } from "@/components/ui/button"

const MODES = [
  { id: "light", name: "Light", Icon: Sun },
  { id: "dark", name: "Dark", Icon: Moon },
  { id: "system", name: "System", Icon: Monitor },
]

export function ModeSwitch() {
  const { theme, setTheme } = useTheme()
  return (
    <div role="group" aria-label="Mode" className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
      {MODES.map(({ id, name, Icon }) => (
        <Button
          key={id}
          size="sm"
          variant="ghost"
          aria-pressed={theme === id}
          className="aria-pressed:bg-background aria-pressed:shadow-sm"
          onClick={() => setTheme(id)}
        >
          <Icon /> {name}
        </Button>
      ))}
    </div>
  )
}
