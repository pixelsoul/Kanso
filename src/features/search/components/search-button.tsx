"use client"

import { Search } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { NAV_LABEL, NAV_ROW } from "@/features/navigation/nav-row"
import { cn } from "@/lib/utils"
import { useShortcutLabel } from "../shortcut"
import { useOpenSearch } from "./search-provider"

/** For the nav: looks like a search field, or just its icon when the nav is collapsed. */
export function SearchRowButton() {
  const openSearch = useOpenSearch()
  const shortcut = useShortcutLabel()
  return (
    <Hint text={`Search (${shortcut})`} side="right">
      <button
        type="button"
        aria-haspopup="dialog"
        className={cn(
          NAV_ROW,
          "border border-input bg-background px-[11px] font-normal nav-collapsed:border-transparent nav-collapsed:bg-transparent nav-collapsed:hover:bg-muted",
        )}
        onClick={openSearch}
      >
        <Search />
        <span className={cn(NAV_LABEL, "flex-1 text-left")}>Search</span>
        <kbd aria-hidden className="font-sans text-xs whitespace-nowrap nav-collapsed:hidden">
          {shortcut}
        </kbd>
      </button>
    </Hint>
  )
}

/** For the bar at the top on phones and tablets. */
export function SearchIconButton() {
  return (
    <Hint text="Search" side="bottom">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Search"
        aria-haspopup="dialog"
        onClick={useOpenSearch()}
      >
        <Search className="size-5" />
      </Button>
    </Hint>
  )
}
