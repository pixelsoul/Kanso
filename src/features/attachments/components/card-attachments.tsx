"use client"

import { Paperclip } from "lucide-react"
import { useBoard } from "@/features/boards/components/board-context"
import type { AttachmentData } from "@/features/boards/queries"
import { CardSection } from "@/features/cards/components/card-section"
import { fileType } from "../file-type"
import { useIncomingFiles } from "../use-incoming-files"
import { useUploads } from "../use-uploads"
import { AddFileButton } from "./add-file-button"
import { DropOverlay } from "./drop-overlay"
import { FileRow } from "./file-row"
import { MediaTile } from "./media-tile"
import { UploadRow } from "./upload-row"

type CardAttachmentsProps = { cardId: string; attachments: AttachmentData[] }

const isMedia = ({ name }: AttachmentData) => ["image", "video"].includes(fileType(name).kind)

/** Pictures and videos first, as they are easy to recognize, then the other files by name. */
export function CardAttachments({ cardId, attachments }: CardAttachmentsProps) {
  const { maxFileBytes } = useBoard()
  const { uploads, addFiles } = useUploads(cardId, maxFileBytes)
  const isDragging = useIncomingFiles(addFiles)
  const media = attachments.filter(isMedia)
  const files = attachments.filter((attachment) => !isMedia(attachment))

  return (
    <CardSection icon={Paperclip} title="Attachments" count={attachments.length}>
      {media.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {media.map((attachment) => (
            <MediaTile key={attachment.id} attachment={attachment} />
          ))}
        </ul>
      )}
      {files.length + uploads.length > 0 && (
        <ul className="grid grid-cols-1 gap-2">
          {files.map((attachment) => (
            <FileRow key={attachment.id} attachment={attachment} />
          ))}
          {uploads.map((upload) => (
            <UploadRow key={upload.id} upload={upload} />
          ))}
        </ul>
      )}
      <AddFileButton onFiles={addFiles} />
      {isDragging && <DropOverlay />}
    </CardSection>
  )
}
