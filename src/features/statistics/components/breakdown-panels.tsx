import type { AvatarUser } from "@/features/avatars/appearance"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { DUE_STATUS_CLASSES } from "@/features/cards/components/due-date-badge"
import { PRIORITY_DISPLAY } from "@/features/cards/priorities"
import { LABEL_COLOR_CLASSES } from "@/features/labels/colors"
import { cn } from "@/lib/utils"
import type { byBoard, byColumn, byPerson, byPriority } from "../breakdown"
import { BarRow, toShares } from "./bar-row"
import { Panel } from "./panel"

const LIST = "grid grid-cols-1 gap-5"

export function ColumnsPanel({ columns }: { columns: ReturnType<typeof byColumn> }) {
  const shares = toShares(columns.map(({ count }) => count))
  return (
    <Panel title="Cards per column">
      <ul className={LIST}>
        {columns.map(({ id, name, color, count }, i) => (
          <BarRow
            key={id}
            label={<span className="truncate">{name}</span>}
            value={count}
            share={shares[i]}
            color={LABEL_COLOR_CLASSES[color].swatch}
          />
        ))}
      </ul>
    </Panel>
  )
}

type BoardsPanelProps = {
  boards: ReturnType<typeof byBoard>
  onChoose: (boardId: string) => void
}

export function BoardsPanel({ boards, onChoose }: BoardsPanelProps) {
  return (
    <Panel title="Progress per board">
      <ul className={LIST}>
        {boards.map(({ id, name, total, done }) => (
          <BarRow
            key={id}
            label={
              <button
                type="button"
                onClick={() => onChoose(id)}
                className="truncate rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {name}
              </button>
            }
            value={total === 0 ? "No cards" : `${done} of ${total} done`}
            share={total === 0 ? 0 : done / total}
            color="bg-chart-2"
          />
        ))}
      </ul>
    </Panel>
  )
}

export function PeoplePanel({ people }: { people: ReturnType<typeof byPerson<AvatarUser>> }) {
  const shares = toShares(people.map(({ count }) => count))
  return (
    <Panel title="Open cards per person">
      <ul className={LIST}>
        {people.map(({ person, count, overdue }, i) => (
          <BarRow
            key={person?.id ?? "nobody"}
            label={
              <>
                <UserAvatar user={person} className="size-6 text-[0.625rem]" />
                <span className="truncate">{person?.name ?? "Nobody"}</span>
              </>
            }
            value={
              <>
                {overdue > 0 && (
                  <span className={cn("text-xs", DUE_STATUS_CLASSES.overdue)}>
                    {overdue} overdue
                  </span>
                )}
                {count}
              </>
            }
            share={shares[i]}
          />
        ))}
      </ul>
    </Panel>
  )
}

export function PrioritiesPanel({ priorities }: { priorities: ReturnType<typeof byPriority> }) {
  const shares = toShares(priorities.map(({ count }) => count))
  return (
    <Panel title="Open cards per priority">
      <ul className={LIST}>
        {priorities.map(({ priority, count }, i) => (
          <BarRow
            key={priority}
            label={PRIORITY_DISPLAY[priority].label}
            value={count}
            share={shares[i]}
          />
        ))}
      </ul>
    </Panel>
  )
}
