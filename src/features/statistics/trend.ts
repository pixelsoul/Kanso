import { isWithin, type Bucket } from "./period"
import type { CardFact } from "./queries"

export type TrendPoint = {
  bucket: Bucket
  added: number
  finished: number
  /** Still open when the step ended. */
  open: number
}

type Lifetime = { from: Date; to: Date | null }

/**
 * How the number of open cards came to be. It is about the cards that still exist, so the last
 * step always matches the boards as they are. Done cards without a time are left out: nobody knows
 * when they stopped being open.
 */
export function toTrend(cards: CardFact[], buckets: Bucket[]): TrendPoint[] {
  const lifetimes = cards.filter(hasKnownTimes).map(toLifetime)
  return buckets.map((bucket) => ({
    bucket,
    added: lifetimes.filter(({ from }) => isWithin(from, bucket)).length,
    finished: lifetimes.filter(({ to }) => to && isWithin(to, bucket)).length,
    open: lifetimes.filter(({ from, to }) => from < bucket.end && !(to && to < bucket.end)).length,
  }))
}

export const hasKnownTimes = ({ isDone, doneAt }: CardFact) => !isDone || doneAt !== null

function toLifetime({ createdAt, isDone, doneAt }: CardFact): Lifetime {
  if (!isDone || !doneAt) return { from: createdAt, to: null }
  // Imported cards can be done before they were created here.
  return { from: createdAt < doneAt ? createdAt : doneAt, to: doneAt }
}
