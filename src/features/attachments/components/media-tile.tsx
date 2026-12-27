"use client"

import { useState } from "react"
import { Play } from "lucide-react"
import type { AttachmentData } from "@/features/boards/queries"
import { fileType } from "../file-type"
import { attachmentPath } from "../paths"
import { DeleteAttachmentButton } from "./delete-attachment-button"
import { MediaViewer } from "./media-viewer"

/** A small preview that opens large. */
export function MediaTile({ attachment }: { attachment: AttachmentData }) {
  const [isOpen, setIsOpen] = useState(false)
  const { name } = attachment

  return (
    <li className="grid min-w-0 grid-cols-1 gap-1.5">
      <button
        type="button"
        aria-label={`Open ${name}`}
        onClick={() => setIsOpen(true)}
        className="relative aspect-video overflow-hidden rounded-lg border bg-muted/50 transition-opacity outline-none hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Preview attachment={attachment} />
      </button>
      <div className="flex items-center gap-1 pl-1 text-xs text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <DeleteAttachmentButton attachment={attachment} />
      </div>
      {isOpen && <MediaViewer attachment={attachment} onClose={() => setIsOpen(false)} />}
    </li>
  )
}

function Preview({ attachment: { id, name } }: { attachment: AttachmentData }) {
  if (fileType(name).kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- Private, so Next.js can't resize it.
      <img src={attachmentPath(id)} alt="" loading="lazy" className="size-full object-cover" />
    )
  }
  return (
    <>
      {/* The time makes phones show a frame instead of nothing. */}
      <video
        src={`${attachmentPath(id)}#t=0.1`}
        preload="metadata"
        muted
        playsInline
        tabIndex={-1}
        className="size-full object-cover"
      />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-10 place-items-center rounded-full bg-black/60 text-white">
          <Play aria-hidden className="size-5 fill-current" />
        </span>
      </span>
    </>
  )
}
