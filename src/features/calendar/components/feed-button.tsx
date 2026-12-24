"use client"

import { Rss } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useAction } from "@/hooks/use-action"
import { createFeedLink } from "../actions"
import { FeedLink } from "./feed-link"

/** `url` is null until the user has created a feed link. */
export function FeedButton({ url }: { url: string | null }) {
  const { run, isPending } = useAction(createFeedLink)
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Rss /> Subscribe
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Subscribe from your calendar app</DialogTitle>
          <DialogDescription>
            Shows unfinished cards with a due date, from all your projects. Anyone with the link can
            read them, so keep it private.
          </DialogDescription>
        </DialogHeader>
        {url ? (
          <FeedLink url={url} />
        ) : (
          <Button disabled={isPending} onClick={() => run({})}>
            Create link
          </Button>
        )}
      </DialogContent>
    </Dialog>
  )
}
