"use client"

import { useRef } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** A link to copy. */
export function CopyField({ label, value }: { label: string; value: string }) {
  const input = useRef<HTMLInputElement>(null)

  async function copy() {
    input.current?.select()
    try {
      await navigator.clipboard.writeText(value)
      toast.success("Link copied.")
    } catch {
      // Browsers only allow copying on https or localhost, and home servers often use plain http.
      toast.info("The link is selected. Copy it with Ctrl+C or Cmd+C.")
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
