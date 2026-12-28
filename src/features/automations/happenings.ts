import type { ActivityEvent } from "@/features/activity/events"
import type { Trigger } from "./schemas"

/** What someone just did to a card. */
export type Happening =
  | { type: "created" | "moved" | "entered" | "left"; columnId: string }
  | { type: "labeled" | "unlabeled"; labelId: string }
  | {
      type:
        | "finished"
        | "reopened"
        | "prioritized"
        | "reassigned"
        | "commented"
        | "subtasksDone"
        | "rescheduled"
    }

type Column = { id: string; isDone: boolean }

export const happeningsOfNewCard = (column: Column, labels: { id: string }[]): Happening[] => [
  { type: "created", columnId: column.id },
  { type: "entered", columnId: column.id },
  ...labels.map(({ id }) => ({ type: "labeled", labelId: id }) as const),
  ...(column.isDone ? [{ type: "finished" } as const] : []),
]

/** Nothing, if it only changed places in its column. */
export function happeningsOfMove(from: Column, to: Column): Happening[] {
  if (from.id === to.id) return []
  return [
    { type: "left", columnId: from.id },
    { type: "moved", columnId: to.id },
    { type: "entered", columnId: to.id },
    ...(to.isDone && !from.isDone ? [{ type: "finished" } as const] : []),
    ...(from.isDone && !to.isDone ? [{ type: "reopened" } as const] : []),
  ]
}

export const happeningsOfEdit = (events: ActivityEvent[]) =>
  events.flatMap((event): Happening[] => {
    if (event.type === "card.priority") return [{ type: "prioritized" }]
    if (event.type === "card.assigned") return [{ type: "reassigned" }]
    if (event.type === "card.due") return [{ type: "rescheduled" }]
    return []
  })

/** Whether this is what a rule waits for. How many cards a column has is checked apart from this. */
export function isSetOffBy(trigger: Trigger, happening: Happening) {
  const type = trigger.type === "crowded" ? "entered" : trigger.type
  if (type !== happening.type) return false
  if ("columnId" in trigger && "columnId" in happening) {
    return trigger.columnId === null || trigger.columnId === happening.columnId
  }
  if ("labelId" in trigger && "labelId" in happening) return trigger.labelId === happening.labelId
  return true
}
