"use client"

import { toast } from "sonner"
import { CopyField } from "@/components/shared/copy-field"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { createFeedLink, deleteFeedLink } from "../actions"

export function FeedLink({ url }: { url: string }) {
  const replace = useAction(createFeedLink)
  const remove = useAction(deleteFeedLink)
  const isPending = replace.isPending || remove.isPending

  return (
    <div className="grid min-w-0 gap-4">
      <CopyField label="Calendar link" value={url} />
      <p className="text-sm text-muted-foreground">
        In your calendar app, add a calendar by URL. Google Calendar and Outlook on the web read it
        from the internet, so they can&apos;t reach a server that is only on your home network.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => replace.run({}, { onSuccess: () => toast.success("The old link no longer works.") })}
        >
          Replace link
        </Button>
        <Button variant="destructive" disabled={isPending} onClick={() => remove.run({})}>
          Turn off
        </Button>
      </div>
    </div>
  )
}
