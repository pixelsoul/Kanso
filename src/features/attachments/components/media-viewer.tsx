"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { AttachmentData } from "@/features/boards/queries"
import { fileType } from "../file-type"
import { formatSize } from "../format-size"
import { attachmentPath, downloadPath } from "../paths"

type MediaViewerProps = { attachment: AttachmentData; onClose: () => void }

const MEDIA_CLASS = "mx-auto max-h-[calc(100dvh-10rem)] max-w-full rounded-lg"

/** A picture or video as large as the screen allows. */
export function MediaViewer({ attachment: { id, name, size }, onClose }: MediaViewerProps) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        aria-describedby={undefined}
        className="w-max grid-cols-1 min-w-[min(24rem,calc(100%-2rem))] sm:max-w-[calc(100%-4rem)]"
      >
        <DialogHeader className="flex-row items-center gap-3 pr-10">
          <DialogTitle className="min-w-0 truncate text-base leading-normal">{name}</DialogTitle>
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {formatSize(size)}
          </span>
          <Button variant="outline" size="sm" className="ml-auto" asChild>
            <a href={downloadPath(id)}>
              <Download /> Download
            </a>
          </Button>
        </DialogHeader>
        {fileType(name).kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element -- Private, so Next.js can't resize it.
          <img src={attachmentPath(id)} alt={name} className={MEDIA_CLASS} />
        ) : (
          <video src={attachmentPath(id)} controls autoPlay playsInline className={MEDIA_CLASS} />
        )}
      </DialogContent>
    </Dialog>
  )
}
