import { isWithin, type Span } from "./period"
import type { CardFact } from "./queries"

/** Quicker than this, a card was only added to note something that was already done. */
const MIN_WORK_MS = 60_000
const DAY_MS = 86_400_000

export type Summary = ReturnType<typeof summarize>

/** `today` is a plain day like 2027-01-31. */
export function summarize(
  cards: CardFact[],
  { current, previous }: { current: Span; previous: Span },
  today: string,
) {
  const open = cards.filter((card) => !card.isDone)
  const finished = finishedIn(cards, current)
  return {
    total: cards.length,
    open: open.length,
    done: cards.length - open.length,
    overdue: open.filter((card) => isOverdue(card, today)).toSorted(byDueDate),
    finished: finished.length,
    finishedBefore: finishedIn(cards, previous).length,
    daysToFinish: median(finished.map(workTime).filter((time) => time >= MIN_WORK_MS)),
  }
}

export const isOverdue = ({ isDone, dueDate }: CardFact, today: string) =>
  !isDone && dueDate !== null && dueDate < today

const byDueDate = (a: CardFact, b: CardFact) => a.dueDate!.localeCompare(b.dueDate!)

const finishedIn = (cards: CardFact[], span: Span) =>
  cards.filter(({ isDone, doneAt }) => isDone && doneAt && isWithin(doneAt, span))

const workTime = ({ createdAt, doneAt }: CardFact) => doneAt!.getTime() - createdAt.getTime()

/** The middle one, in days. A few cards that took forever don't change it, as with an average. */
function median(times: number[]) {
  if (times.length === 0) return null
  const sorted = times.toSorted((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const time = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
  return time / DAY_MS
}
