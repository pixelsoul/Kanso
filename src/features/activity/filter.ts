import { isUuid } from "@/lib/validation"
import { EVENT_KINDS, type EventKind } from "./events"

/** What the activity page shows. It is kept in the address, so a view can be linked to. */
export type ActivityFilter = {
  boardId?: string
  cardId?: string
  actorId?: string
  kind?: EventKind
  /** Only what came before this entry, for going back in time. */
  before?: number
}

type Params = Record<string, string | string[] | undefined>

const isKind = (value: string): value is EventKind => Object.hasOwn(EVENT_KINDS, value)

/** Reads the filter from the address. Anything malformed is left out. */
export function parseFilter(params: Params): ActivityFilter {
  const read = (name: string, isValid: (value: string) => boolean) => {
    const value = params[name]
    return typeof value === "string" && isValid(value) ? value : undefined
  }
  const before = read("before", (value) => /^\d{1,15}$/.test(value))
  return {
    boardId: read("board", isUuid),
    cardId: read("card", isUuid),
    actorId: read("person", (value) => value.length > 0 && value.length <= 100),
    kind: read("kind", isKind) as EventKind | undefined,
    before: before ? Number(before) : undefined,
  }
}

export function activityPath(projectId: string, filter: ActivityFilter = {}) {
  const { boardId, cardId, actorId, kind, before } = filter
  const params = { board: boardId, card: cardId, person: actorId, kind, before: before?.toString() }
  const set = Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1]))
  const query = new URLSearchParams(set).toString()
  return `/projects/${projectId}/activity${query && `?${query}`}`
}
