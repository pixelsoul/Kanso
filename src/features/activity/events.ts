import type { Priority } from "@/features/cards/priorities"

/** A card that was deleted or archived along with others. */
export type LostCard = { number: number; title: string }

type Named = { name: string }
/** An automation, as the sentence that describes it. */
type Ruled = { rule: string }
type Change<T = string> = { from: T; to: T }

/**
 * What can happen in a project, with what is needed to tell about it later. Names are kept as they
 * were, as what they refer to may be renamed or deleted. These are stored, so don't change the
 * meaning of one that exists.
 */
type EventDetails = {
  "project.created": object
  "project.imported": object
  "project.renamed": Change
  "member.joined": object
  "member.left": object
  "member.removed": Named
  "member.role": Named & { role: "admin" | "member" }
  "invite.created": object
  "invite.deleted": object
  "label.created": Named
  "label.renamed": Change
  "label.recolored": Named
  "label.deleted": Named
  "board.created": object
  "board.imported": object
  "board.renamed": Change
  "board.descriptions": { isShown: boolean }
  "board.deleted": { cards: LostCard[] }
  "automation.created": Ruled
  "automation.changed": Ruled
  "automation.switched": Ruled & { isOn: boolean }
  "automation.deleted": Ruled
  "column.created": Named
  "column.renamed": Change
  "column.recolored": Named
  "column.moved": Named
  "column.done": Named & { isDone: boolean }
  "column.archived": Named & { cards: LostCard[] }
  "column.deleted": Named & { cards: LostCard[] }
  "card.created": { column: string }
  "card.moved": Change
  "card.renamed": Change
  "card.described": object
  "card.priority": Change<Priority>
  "card.due": Change<string | null>
  "card.assigned": Change<string | null>
  "card.labeled": Named
  "card.unlabeled": Named
  "card.archived": object
  "card.restored": object
  "card.deleted": { column: string }
  "subtask.created": Named
  "subtask.done": Named & { isDone: boolean }
  "subtask.deleted": Named
  "comment.created": object
  "comment.deleted": object
  "file.created": Named
  "file.deleted": Named
}

export type EventType = keyof EventDetails
export type ActivityEvent = { [T in EventType]: { type: T } & EventDetails[T] }[EventType]

export const EVENT_KINDS = {
  created: "Added",
  moved: "Moved",
  edited: "Edited",
  archived: "Archived",
  deleted: "Deleted",
  comments: "Comments",
  members: "Members",
} as const

export type EventKind = keyof typeof EVENT_KINDS

const KIND_OF: Record<EventType, EventKind> = {
  "project.created": "created",
  "project.imported": "created",
  "project.renamed": "edited",
  "member.joined": "members",
  "member.left": "members",
  "member.removed": "members",
  "member.role": "members",
  "invite.created": "members",
  "invite.deleted": "members",
  "label.created": "created",
  "label.renamed": "edited",
  "label.recolored": "edited",
  "label.deleted": "deleted",
  "board.created": "created",
  "board.imported": "created",
  "board.renamed": "edited",
  "board.descriptions": "edited",
  "board.deleted": "deleted",
  "automation.created": "created",
  "automation.changed": "edited",
  "automation.switched": "edited",
  "automation.deleted": "deleted",
  "column.created": "created",
  "column.renamed": "edited",
  "column.recolored": "edited",
  "column.moved": "moved",
  "column.done": "edited",
  "column.archived": "archived",
  "column.deleted": "deleted",
  "card.created": "created",
  "card.moved": "moved",
  "card.renamed": "edited",
  "card.described": "edited",
  "card.priority": "edited",
  "card.due": "edited",
  "card.assigned": "edited",
  "card.labeled": "edited",
  "card.unlabeled": "edited",
  "card.archived": "archived",
  "card.restored": "archived",
  "card.deleted": "deleted",
  "subtask.created": "created",
  "subtask.done": "edited",
  "subtask.deleted": "deleted",
  "comment.created": "comments",
  "comment.deleted": "comments",
  "file.created": "created",
  "file.deleted": "deleted",
}

export const typesOfKind = (kind: EventKind) =>
  (Object.keys(KIND_OF) as EventType[]).filter((type) => KIND_OF[type] === kind)
