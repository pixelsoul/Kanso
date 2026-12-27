"use client"

import { useEffect, useEffectEvent, useState } from "react"

const hasFiles = (data: DataTransfer | null) => data?.types.includes("Files") ?? false

/**
 * Takes files that are dropped or pasted anywhere on the page, so there is no need to aim. Returns
 * whether files are being dragged over it right now.
 */
export function useIncomingFiles(onFiles: (files: File[]) => void) {
  const [isDragging, setIsDragging] = useState(false)
  const handleFiles = useEffectEvent(onFiles)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    window.addEventListener(
      "dragover",
      (event) => {
        if (!hasFiles(event.dataTransfer)) return
        // Without this the browser would open the file instead.
        event.preventDefault()
        setIsDragging(true)
      },
      { signal },
    )
    window.addEventListener(
      "dragleave",
      // Only when leaving the window. Moving between elements inside it also counts as leaving.
      (event) => event.relatedTarget === null && setIsDragging(false),
      { signal },
    )
    window.addEventListener(
      "drop",
      (event) => {
        setIsDragging(false)
        if (!hasFiles(event.dataTransfer)) return
        event.preventDefault()
        handleFiles([...event.dataTransfer!.files])
      },
      { signal },
    )
    window.addEventListener(
      "paste",
      ({ clipboardData }) => {
        // Text copied from Word or Excel comes with a picture of itself, which nobody wants.
        const isText = clipboardData?.types.includes("text/plain")
        if (hasFiles(clipboardData) && !isText) handleFiles([...clipboardData!.files])
      },
      { signal },
    )
    return () => controller.abort()
  }, [])

  return isDragging
}
