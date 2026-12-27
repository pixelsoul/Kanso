"use client"

import { type ComponentProps, useId } from "react"
import { PopoverContent } from "@/components/ui/popover"
import { isLinkClick } from "@/lib/is-link-click"
import { cn } from "@/lib/utils"

type ListPopoverContentProps = Omit<ComponentProps<typeof PopoverContent>, "title"> & {
  title: string
  /** Called when the user follows a link in the list, which should close it. */
  onFollow: () => void
}

/** A titled list of links that scrolls when it is taller than the screen. */
export function ListPopoverContent({
  title,
  onFollow,
  className,
  children,
  ...props
}: ListPopoverContentProps) {
  const titleId = useId()
  return (
    <PopoverContent
      collisionPadding={16}
      aria-labelledby={titleId}
      className={cn(
        "max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-2rem)] gap-0 p-0",
        className,
      )}
      onOpenAutoFocus={(event) => {
        // The list itself rather than its first link, which would look selected.
        event.preventDefault()
        if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
      }}
      onClick={(event) => isLinkClick(event) && onFollow()}
      {...props}
    >
      <h2 id={titleId} className="border-b px-6 py-4 text-base font-semibold">
        {title}
      </h2>
      <div className="relative min-h-0 overflow-y-auto p-6">{children}</div>
    </PopoverContent>
  )
}
