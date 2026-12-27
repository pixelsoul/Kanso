import { eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { user, type card } from "@/db/schema"
import type { ActivityEvent } from "@/features/activity/events"

type Fields = Pick<
  typeof card.$inferSelect,
  "title" | "description" | "priority" | "dueDate" | "assigneeId"
>

/** What an edit changes about a card, for the activity. Fields that stay the same are left out. */
export async function cardChanges(
  tx: Transaction,
  before: Fields,
  changes: Partial<Fields>,
): Promise<ActivityEvent[]> {
  const after = { ...before, ...changes }
  const events: ActivityEvent[] = []
  if (after.title !== before.title) {
    events.push({ type: "card.renamed", from: before.title, to: after.title })
  }
  if (after.description !== before.description) events.push({ type: "card.described" })
  if (after.priority !== before.priority) {
    events.push({ type: "card.priority", from: before.priority, to: after.priority })
  }
  if (after.dueDate !== before.dueDate) {
    events.push({ type: "card.due", from: before.dueDate, to: after.dueDate })
  }
  if (after.assigneeId !== before.assigneeId) {
    events.push({
      type: "card.assigned",
      from: await nameOf(tx, before.assigneeId),
      to: await nameOf(tx, after.assigneeId),
    })
  }
  return events
}

async function nameOf(tx: Transaction, userId: string | null) {
  if (!userId) return null
  const [found] = await tx.select({ name: user.name }).from(user).where(eq(user.id, userId))
  return found?.name ?? null
}
