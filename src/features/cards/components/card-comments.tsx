"use client"

import { format } from "date-fns"
import { MessageSquare, X } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { AutomationAvatar } from "@/features/activity/components/automation-avatar"
import { AN_AUTOMATION } from "@/features/activity/who-did"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import type { CardData } from "@/features/boards/queries"
import { Markdown } from "@/features/rich-text/components/markdown"
import { useAction } from "@/hooks/use-action"
import { authClient } from "@/lib/auth-client"
import { deleteComment } from "../actions"
import { CardSection } from "./card-section"
import { CommentForm } from "./comment-form"

type Comment = CardData["comments"][number]

export function CardComments({ cardId, comments }: { cardId: string; comments: Comment[] }) {
  const { data: session } = authClient.useSession()
  return (
    <CardSection icon={MessageSquare} title="Comments" count={comments.length}>
      {comments.length > 0 && (
        <ul className="grid grid-cols-1 gap-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              canDelete={comment.isAutomatic || comment.authorId === session?.user.id}
            />
          ))}
        </ul>
      )}
      <CommentForm cardId={cardId} />
    </CardSection>
  )
}

/** An imported name is marked, as nobody here can vouch for it. */
function authorOf({ isAutomatic, author, authorName }: Comment) {
  if (isAutomatic) return AN_AUTOMATION
  if (author) return author.name
  return authorName ? `${authorName} (imported)` : "Deleted user"
}

function CommentItem({ comment, canDelete }: { comment: Comment; canDelete: boolean }) {
  const { run, isPending } = useAction(deleteComment)
  return (
    <li className="rounded-lg border p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
        {comment.isAutomatic ? (
          <AutomationAvatar className="size-7" />
        ) : (
          <UserAvatar user={comment.author} className="size-7" />
        )}
        <span className="font-medium text-foreground">{authorOf(comment)}</span>
        {comment.via && <span className="truncate">through {comment.via}</span>}
        <time dateTime={comment.createdAt.toISOString()}>
          {format(comment.createdAt, "MMM d, yyyy, p")}
        </time>
        {canDelete && (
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
      <Markdown text={comment.body} />
    </li>
  )
}
