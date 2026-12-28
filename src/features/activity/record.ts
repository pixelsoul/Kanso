import type { Transaction } from "@/db"
import { activity } from "@/db/schema"
import type { ActivityEvent } from "./events"
import { currentVia, isAutomatic } from "./via"

/** Where something happened. The access checks return it as `place`. */
export type Place = Pick<typeof activity.$inferInsert, "projectId"> &
  Partial<
    Pick<
      typeof activity.$inferInsert,
      "boardId" | "boardName" | "cardId" | "cardNumber" | "cardTitle"
    >
  >

/** Adds to the project's activity. Do it in the transaction of the change, so both or neither happen. */
export async function record(
  tx: Transaction,
  /** Null if nobody in particular did it. */
  actorId: string | null,
  place: Place,
  ...events: ActivityEvent[]
) {
  if (events.length === 0) return
  // What a rule does isn't something the person did, even though they set it off.
  const who = isAutomatic()
    ? { actorId: null, isAutomatic: true }
    : { actorId, via: currentVia() }
  await tx.insert(activity).values(events.map((event) => ({ ...place, ...who, event })))
}
