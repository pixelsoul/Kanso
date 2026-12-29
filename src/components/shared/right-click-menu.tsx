"use client"

import type { MouseEvent, PointerEvent, ReactElement, ReactNode } from "react"
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/ui/context-menu"
import { MenuKind } from "./menu-parts"

type RightClickMenuProps = {
  /** Made of the parts in menu-parts. */
  items: ReactNode
  /** The one element to right-click. Its `data-state` is "open" along with the menu. */
  children: ReactElement
}

/**
 * A shortcut only: nothing shows that it is there, so whatever it offers needs another way too.
 * It leaves touch alone, where holding a card picks it up.
 */
export function RightClickMenu({ items, children }: RightClickMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild onPointerDown={ignoreTouch} onContextMenu={ignoreTouch}>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-52">
        <MenuKind value="context">{items}</MenuKind>
      </ContextMenuContent>
    </ContextMenu>
  )
}

/** The menu doesn't open for events that are prevented. Taps still click. */
function ignoreTouch(event: PointerEvent | MouseEvent) {
  const { nativeEvent } = event
  if (nativeEvent instanceof window.PointerEvent && nativeEvent.pointerType === "touch") {
    event.preventDefault()
  }
}
