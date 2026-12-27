import { createPortal } from "react-dom"
import { Paperclip } from "lucide-react"

/** Covers the page while files are dragged over it. The page itself handles the drop. */
export function DropOverlay() {
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-50 bg-background/80 p-4">
      <div className="flex size-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-primary text-lg font-medium">
        <Paperclip aria-hidden className="size-8 text-primary" />
        Drop to add to this card
      </div>
    </div>,
    document.body,
  )
}
