"use client"

import { startTransition, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { formatSize } from "./format-size"
import { uploadFile } from "./upload-file"

export type Upload = { id: string; name: string; percent: number }

/** Uploads files to a card and keeps track of the ones on their way. */
export function useUploads(cardId: string, maxFileBytes: number) {
  const router = useRouter()
  const [uploads, setUploads] = useState<Upload[]>([])

  async function upload(file: File) {
    if (file.size > maxFileBytes) {
      toast.error(`${file.name} is too large. Files can be at most ${formatSize(maxFileBytes)}.`)
      return
    }
    // Not randomUUID, which browsers only have on https addresses.
    const id = crypto.getRandomValues(new Uint32Array(2)).join("-")
    const finish = () => setUploads((current) => current.filter((it) => it.id !== id))
    setUploads((current) => [...current, { id, name: file.name, percent: 0 }])
    try {
      await uploadFile(cardId, file, (percent) =>
        setUploads((current) => current.map((it) => (it.id === id ? { ...it, percent } : it))),
      )
      // Together, so the upload stays in the list until the attachment takes its place.
      startTransition(() => {
        router.refresh()
        finish()
      })
    } catch (error) {
      finish()
      toast.error(`Couldn't add ${file.name}. ${error instanceof Error ? error.message : ""}`)
    }
  }

  return { uploads, addFiles: (files: File[]) => files.forEach(upload) }
}
