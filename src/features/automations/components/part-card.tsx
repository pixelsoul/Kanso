"use client"

import type { ReactNode } from "react"
import { X } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"

type PartCardProps = {
  /** The menu that says what kind of part it is. */
  menu: ReactNode
  removeLabel: string
  /** Left out if it has to stay. */
  onRemove?: () => void
  children: ReactNode
}

/** One condition or step in the form. */
export function PartCard({ menu, removeLabel, onRemove, children }: PartCardProps) {
  return (
    <li className="grid grid-cols-1 gap-3 rounded-xl border p-4">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{menu}</div>
        {onRemove && (
          <Hint text={removeLabel}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={removeLabel}
              onClick={onRemove}
            >
              <X />
            </Button>
          </Hint>
        )}
      </div>
      {children}
    </li>
  )
}
