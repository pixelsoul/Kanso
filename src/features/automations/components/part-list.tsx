"use client"

import type { ReactNode } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

type PartListProps = {
  title: string
  addLabel: string
  onAdd: () => void
  isFull: boolean
  children: ReactNode[]
}

/** The conditions or the steps of a rule. While there are none, only the button shows. */
export function PartList({ title, addLabel, onAdd, isFull, children }: PartListProps) {
  return (
    <fieldset className="grid min-w-0 grid-cols-1 gap-3">
      {children.length > 0 && (
        <>
          <legend className="mb-2 font-medium">{title}</legend>
          <ol className="grid grid-cols-1 gap-3">{children}</ol>
        </>
      )}
      {!isFull && (
        <Button type="button" variant="ghost" className="justify-self-start" onClick={onAdd}>
          <Plus /> {addLabel}
        </Button>
      )}
    </fieldset>
  )
}
