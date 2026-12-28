import { format, parseISO } from "date-fns"
import type { ActivityEvent } from "@/features/activity/events"

/** Something about a card that people may want to know. */
export type CardNotice =
  | { kind: "assigned" }
  | { kind: "commented"; body: string }
  | { kind: "finished" | "moved"; column: string }
  | { kind: "rescheduled"; dueDate: string | null }

export function describeNotice(notice: CardNotice, who: string, code: string) {
  switch (notice.kind) {
    case "assigned":
      return `${who} assigned ${code} to you`
    case "commented":
      return `${who} commented on ${code}`
    case "finished":
    case "moved":
      return `${who} moved ${code} to ${notice.column}`
    case "rescheduled":
      return notice.dueDate
        ? `${who} set the due date of ${code} to ${format(parseISO(notice.dueDate), "MMMM d, yyyy")}`
        : `${who} removed the due date of ${code}`
  }
}

/** What an edit is worth telling people about. */
export const noticesOf = (events: ActivityEvent[]) =>
  events.flatMap((event): CardNotice[] => {
    if (event.type === "card.assigned") return [{ kind: "assigned" }]
    if (event.type === "card.due") return [{ kind: "rescheduled", dueDate: event.to }]
    return []
  })
