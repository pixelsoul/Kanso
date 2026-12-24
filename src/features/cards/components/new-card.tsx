"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { NewCardForm } from "./new-card-form"

/** The "Add card" button, which becomes a form. */
export function NewCard({ columnId }: { columnId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  if (isOpen) {
    return <NewCardForm columnId={columnId} place="bottom" onClose={() => setIsOpen(false)} />
  }
  return (
    <Button
      variant="ghost"
      className="w-full justify-start text-muted-foreground"
      onClick={() => setIsOpen(true)}
    >
      <Plus /> Add card
    </Button>
  )
}
