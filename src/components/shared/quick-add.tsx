"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type QuickAddProps = {
  /** Button text, also used to name the field, such as "Add card". */
  label: string
  placeholder: string
  onAdd: (text: string) => void
}

/** A button that becomes a text field. It stays open after adding, to enter several in a row. */
export function QuickAdd({ label, placeholder, onAdd }: QuickAddProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [text, setText] = useState("")

  function close() {
    setIsOpen(false)
    setText("")
  }

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        className="w-full justify-start text-muted-foreground"
        onClick={() => setIsOpen(true)}
      >
        <Plus /> {label}
      </Button>
    )
  }

  return (
    <form
      data-handles-escape
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim()) return
        onAdd(text)
        setText("")
      }}
      onBlur={(event) => {
        const leftForm = !event.currentTarget.contains(event.relatedTarget)
        if (leftForm && !text.trim()) close()
      }}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <Input
        autoFocus
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="bg-background"
      />
      <Button type="submit">Add</Button>
    </form>
  )
}
