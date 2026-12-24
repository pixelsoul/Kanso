"use client"

import { useRef, type ChangeEvent } from "react"
import { Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { MAX_FILE_BYTES } from "../limits"

type ImportButtonProps = { label: string; isPending: boolean; onImport: (file: File) => void }

/** Asks for an exported file. */
export function ImportButton({ label, isPending, onImport }: ImportButtonProps) {
  const input = useRef<HTMLInputElement>(null)

  function choose({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0]
    // Otherwise choosing the same file again wouldn't count as a change.
    target.value = ""
    if (!file) return
    // Checked here too, because the server cuts off larger uploads without saying why.
    if (file.size > MAX_FILE_BYTES) toast.error("That file is too large to import.")
    else onImport(file)
  }

  return (
    <>
      <Button variant="outline" disabled={isPending} onClick={() => input.current?.click()}>
        <Upload /> {isPending ? "Importing…" : label}
      </Button>
      <input ref={input} type="file" accept=".zip,.json" aria-label={label} hidden onChange={choose} />
    </>
  )
}
