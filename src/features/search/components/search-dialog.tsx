"use client"

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { SearchPanel } from "./search-panel"

type SearchDialogProps = {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onCloseAutoFocus: (event: Event) => void
}

/** Hangs from the top, so it doesn't jump while the number of results changes. */
export function SearchDialog({ isOpen, onOpenChange, onCloseAutoFocus }: SearchDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        className="top-4 translate-y-0 gap-0 overflow-hidden p-0 shadow-2xl sm:top-[12vh] sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">
          Find cards, boards and projects. Use the arrow keys to choose and Enter to open.
        </DialogDescription>
        <SearchPanel onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
