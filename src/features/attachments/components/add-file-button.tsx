"use client"

import { useRef } from "react"
import { Paperclip } from "lucide-react"
import { Button } from "@/components/ui/button"

export function AddFileButton({ onFiles }: { onFiles: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        aria-label="Files to attach"
        onChange={({ target }) => {
          onFiles([...(target.files ?? [])])
          // So the same file can be chosen again.
          target.value = ""
        }}
      />
      <Button
        variant="ghost"
        className="w-full justify-start text-muted-foreground"
        onClick={() => input.current?.click()}
      >
        <Paperclip /> Add file
        <span className="hidden font-normal opacity-75 sm:inline">or drop or paste one here</span>
      </Button>
    </>
  )
}
