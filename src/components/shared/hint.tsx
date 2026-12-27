"use client"

import type { ComponentProps, FocusEvent, PointerEvent, ReactNode } from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type HintProps = {
  text: string
  side?: ComponentProps<typeof TooltipContent>["side"]
  /** For elements that already show the text: only when `truncate` or the collapsed nav hides it. */
  onlyIfCut?: boolean
  /** One element. A menu's trigger goes in here whole, with its button inside. */
  children: ReactNode
}

/** A short text that pops up next to an element. The element still needs its own accessible name. */
export function Hint({ text, side = "top", onlyIfCut = false, children }: HintProps) {
  const isNeeded = (element: Element) => !onlyIfCut || hasCutText(element)

  function handleMove(event: PointerEvent) {
    const isDragging = event.buttons > 0
    if (isDragging || !isNeeded(event.currentTarget)) event.preventDefault()
  }

  /**
   * Only when tabbing over from another element. Closing a menu or dialog hands focus back from
   * nowhere, and the text would then stay on screen.
   */
  function handleFocus(event: FocusEvent) {
    const element = event.currentTarget
    const isTabbing = event.relatedTarget !== null && element.matches(":focus-visible")
    if (!isTabbing || !isNeeded(element)) event.preventDefault()
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild onPointerMove={handleMove} onFocus={handleFocus}>
        {children}
      </TooltipTrigger>
      <TooltipContent side={side} sideOffset={6} className="text-sm">
        {text}
      </TooltipContent>
    </Tooltip>
  )
}

const hasCutText = (element: Element) =>
  Array.from(element.querySelectorAll(".truncate")).some(
    (label) => label.scrollWidth > label.clientWidth,
  )
