import Link from "next/link"
import type { AvatarUser } from "@/features/avatars/appearance"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { cardPath } from "@/features/cards/card-path"
import { DueDateBadge } from "@/features/cards/components/due-date-badge"
import type { CardFact } from "../queries"
import { Panel } from "./panel"

const SHOWN = 6

type OverduePanelProps = { cards: CardFact[]; people: AvatarUser[] }

/** The cards to ask about first, longest overdue at the top. */
export function OverduePanel({ cards, people }: OverduePanelProps) {
  return (
    <Panel title="Overdue cards">
      {cards.length === 0 && <p className="text-sm text-muted-foreground">Nothing is overdue.</p>}
      <ul className="-mx-3 grid grid-cols-1 gap-1 empty:hidden">
        {cards.slice(0, SHOWN).map(({ id, title, boardId, dueDate, assigneeId }) => {
          const person = people.find((person) => person.id === assigneeId) ?? null
          return (
            <li key={id}>
              <Link
                href={cardPath(boardId, id)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
              >
                <UserAvatar user={person} className="size-6 text-[0.625rem]" />
                <span className="sr-only">{person?.name ?? "Nobody"}:</span>
                <span className="min-w-0 flex-1 truncate">{title}</span>
                <span className="shrink-0">
                  <DueDateBadge dueDate={dueDate!} isDone={false} />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      {cards.length > SHOWN && (
        <p className="text-sm text-muted-foreground">And {cards.length - SHOWN} more</p>
      )}
    </Panel>
  )
}
