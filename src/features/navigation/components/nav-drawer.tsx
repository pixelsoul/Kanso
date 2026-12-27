"use client"

import { useState, type MouseEvent, type ReactNode } from "react"
import { Menu } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { APP_NAME } from "@/lib/app"

export function NavDrawer({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  /** Following any link in the drawer closes it. */
  function closeAfterLink({ target }: MouseEvent) {
    if (target instanceof Element && target.closest("a")) setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <Hint text="Menu" side="bottom">
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="-ml-2.5" aria-label="Menu">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
      </Hint>
      <SheetContent side="left" className="gap-0" onClick={closeAfterLink}>
        <SheetHeader className="px-6 pt-5 pb-2">
          <SheetTitle>{APP_NAME}</SheetTitle>
          <SheetDescription className="sr-only">Pages, projects and settings</SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  )
}
