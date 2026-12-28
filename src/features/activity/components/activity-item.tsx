import { format } from "date-fns"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import type { ActivityEntry } from "../queries"
import { EventPlace } from "./event-place"
import { EventText } from "./event-text"
import { LostCards } from "./lost-cards"

type ActivityItemProps = { entry: ActivityEntry; projectKey: string }

export function ActivityItem({ entry, projectKey }: ActivityItemProps) {
  const { actor, via, event, createdAt } = entry
  return (
    <li className="flex gap-4 px-5 py-4">
      <UserAvatar user={actor} className="size-8" />
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:gap-4">
        <div className="grid min-w-0 flex-1 gap-1">
          <p className="break-words text-muted-foreground">
            <span className="font-medium text-foreground">{actor?.name ?? "A deleted user"}</span>{" "}
            {via && <>through {via} </>}
            <EventText event={event} />
          </p>
          <EventPlace entry={entry} projectKey={projectKey} />
          {"cards" in event && <LostCards cards={event.cards} projectKey={projectKey} />}
        </div>
        <time
          dateTime={createdAt.toISOString()}
          className="shrink-0 text-sm sm:pt-0.5 text-muted-foreground"
        >
          {format(createdAt, "p")}
        </time>
      </div>
    </li>
  )
}
