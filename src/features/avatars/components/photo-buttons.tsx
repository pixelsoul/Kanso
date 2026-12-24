"use client"

import { useRef, type ChangeEvent } from "react"
import { Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { deleteAvatarPhoto, setAvatarPhoto } from "../actions"
import { resizePhoto } from "../resize-photo"

export function PhotoButtons({ hasPhoto }: { hasPhoto: boolean }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const upload = useAction(setAvatarPhoto)
  const remove = useAction(deleteAvatarPhoto)
  const isPending = upload.isPending || remove.isPending

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Otherwise choosing the same file again would do nothing.
    event.target.value = ""
    if (!file) return
    try {
      upload.run({ photo: await resizePhoto(file) })
    } catch {
      toast.error("Couldn't open that picture. Please try a JPEG or PNG file.")
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        aria-label="Photo"
        className="hidden"
        onChange={choose}
      />
      <Button variant="outline" disabled={isPending} onClick={() => fileInput.current?.click()}>
        <Upload /> {hasPhoto ? "Change photo" : "Upload photo"}
      </Button>
      {hasPhoto && (
        <Button variant="ghost" disabled={isPending} onClick={() => remove.run({})}>
          <Trash2 /> Remove photo
        </Button>
      )}
    </div>
  )
}
