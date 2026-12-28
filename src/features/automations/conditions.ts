import { eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { card } from "@/db/schema"
import { PRIORITIES } from "@/features/cards/priorities"
import { getToday } from "@/features/server-settings/today"
import { shiftDay } from "@/lib/shift-day"
import type { Condition } from "./schemas"

export type Facts = NonNullable<Awaited<ReturnType<typeof loadFacts>>>

/** What conditions can ask about a card. The actor is whoever set off the rule, if anyone did. */
export async function loadFacts(tx: Transaction, actor: string | null, cardId: string) {
  const [found, today] = [
    await tx.query.card.findFirst({
      where: eq(card.id, cardId),
      columns: { columnId: true, priority: true, assigneeId: true, dueDate: true },
      with: {
        cardLabels: { columns: { labelId: true } },
        subtasks: { columns: { isDone: true } },
      },
    }),
    await getToday(tx),
  ]
  return found && { ...found, today, actor }
}

export function isMet(condition: Condition, facts: Facts): boolean {
  switch (condition.type) {
    case "column":
      return (facts.columnId === condition.columnId) === condition.is
    case "label":
      return facts.cardLabels.some(({ labelId }) => labelId === condition.labelId) === condition.is
    case "priority":
      return (facts.priority === condition.priority) === condition.is
    case "minPriority":
      return PRIORITIES.indexOf(facts.priority) >= PRIORITIES.indexOf(condition.priority)
    case "assignee":
      return (facts.assigneeId === condition.userId) === condition.is
    case "hasDue":
      return (facts.dueDate !== null) === condition.is
    case "overdue":
      return facts.dueDate !== null && facts.dueDate < facts.today
    case "dueWithin":
      return (
        facts.dueDate !== null &&
        facts.dueDate >= facts.today &&
        facts.dueDate <= shiftDay(facts.today, condition.days)
      )
    case "openSubtasks":
      return facts.subtasks.some(({ isDone }) => !isDone) === condition.is
    case "actor":
      return (facts.actor === condition.userId) === condition.is
  }
}
