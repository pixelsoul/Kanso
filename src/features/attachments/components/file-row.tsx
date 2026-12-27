import { File, FileText } from "lucide-react"
import type { AttachmentData } from "@/features/boards/queries"
import { fileType } from "../file-type"
import { formatSize } from "../format-size"
import { attachmentPath, downloadPath } from "../paths"
import { DeleteAttachmentButton } from "./delete-attachment-button"

/** A PDF opens in a new tab, and any other file is downloaded. */
export function FileRow({ attachment }: { attachment: AttachmentData }) {
  const { id, name, size } = attachment
  const isPdf = fileType(name).kind === "pdf"
  const Icon = isPdf ? FileText : File
  const link = isPdf
    ? { href: attachmentPath(id), target: "_blank", rel: "noreferrer" }
    : { href: downloadPath(id) }

  return (
    <li className="flex items-center gap-2 rounded-lg border pr-2 transition-colors hover:bg-muted/50">
      <a
        {...link}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <span className="text-xs whitespace-nowrap text-muted-foreground">{formatSize(size)}</span>
        {isPdf && <span className="sr-only">(opens in a new tab)</span>}
      </a>
      <DeleteAttachmentButton attachment={attachment} />
    </li>
  )
}
