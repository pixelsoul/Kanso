"use client"

import { useRef } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type CopyFieldProps = {
  label: string
  value: string
  /** What it is, for the message after copying. */
  kind?: string
}

/** A link or something like it to copy. */
export function CopyField({ label, value, kind = "Link" }: CopyFieldProps) {
  const input = useRef<HTMLInputElement>(null)

  async function copy() {
    input.current?.select()
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${kind} copied.`)
    } catch {
      // Browsers only allow copying on https or localhost, and home servers often use plain http.
      toast.info(`${kind} selected. Copy it with Ctrl+C or Cmd+C.`)
    }
  }

  return (
    <div className="flex gap-2">
      <Input
        ref={input}
        readOnly
        aria-label={label}
        value={value}
        onFocus={(event) => event.target.select()}
      />
      <Button onClick={copy}>
        <Copy /> Copy
      </Button>
    </div>
  )
}
