"use client"

import { PanelLeft } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { useNavCollapsed } from "../use-nav-collapsed"

export function CollapseButton() {
  const { isCollapsed, setCollapsed } = useNavCollapsed()
  return (
    <Hint text={isCollapsed ? "Open sidebar" : "Collapse sidebar"} side="right">
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground not-hover:aria-expanded:bg-transparent not-hover:aria-expanded:text-muted-foreground"
        aria-label="Sidebar"
        aria-expanded={!isCollapsed}
        onClick={() => setCollapsed(!isCollapsed)}
      >
        <PanelLeft className="size-5" />
      </Button>
    </Hint>
  )
}
