"use client"

import { useState } from "react"
import { format } from "date-fns"
import { X } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import type { CardData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { authClient } from "@/lib/auth-client"
import { createComment, deleteComment } from "../actions"
import { CardSection } from "./card-section"

type Comment = CardData["comments"][number]

export function CardComments({ cardId, comments }: { cardId: string; comments: Comment[] }) {
  const { data: session } = authClient.useSession()
  return (
    <CardSection title="Comments">
      <ul className="grid gap-4">
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            isOwn={comment.authorId === session?.user.id}
          />
        ))}
      </ul>
      <CommentForm cardId={cardId} />
    </CardSection>
  )
}

/** An imported name is marked, as nobody here can vouch for it. */
function authorOf({ author, authorName }: Comment) {
  if (author) return author.name
  return authorName ? `${authorName} (imported)` : "Deleted user"
}

function CommentItem({ comment, isOwn }: { comment: Comment; isOwn: boolean }) {
  const { run, isPending } = useAction(deleteComment)
  return (
    <li className="rounded-lg border p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
        <UserAvatar user={comment.author} className="size-7" />
        <span className="font-medium text-foreground">{authorOf(comment)}</span>
        {comment.via && <span className="truncate">through {comment.via}</span>}
        <time dateTime={comment.createdAt.toISOString()}>
          {format(comment.createdAt, "MMM d, yyyy, p")}
        </time>
        {isOwn && (
          <Hint text="Delete">
            <Button
              variant="ghost"
              size="icon-xs"
              className="ml-auto"
              aria-label="Delete comment"
              disabled={isPending}
              onClick={() => run({ commentId: comment.id })}
            >
              <X />
            </Button>
          </Hint>
        )}
      </div>
      <p className="break-words whitespace-pre-wrap">{comment.body}</p>
    </li>
  )
}

function CommentForm({ cardId }: { cardId: string }) {
  const [body, setBody] = useState("")
  const { run, isPending } = useAction(createComment)
  return (
    <form
      className="grid justify-items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        run({ cardId, body }, { onSuccess: () => setBody("") })
      }}
    >
      <Textarea
        aria-label="New comment"
        placeholder="Write a comment…"
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      <Button type="submit" variant="secondary" disabled={isPending || !body.trim()}>
        Comment
      </Button>
    </form>
  )
}
