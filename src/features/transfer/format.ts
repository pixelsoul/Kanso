import { z } from "zod"
import { PRIORITIES } from "@/features/cards/priorities"
import { LABEL_COLORS } from "@/features/labels/colors"
import { requiredText } from "@/lib/validation"

/**
 * What an exported file holds. Things refer to each other by name instead of id, so a file means
 * the same on any server. People are only names: never add their email addresses.
 *
 * Raise the version when older versions of the app would import a file wrongly, and keep reading
 * the earlier ones.
 */
export const FORMAT = "kanso"
export const FORMAT_VERSION = 1

export const CONTENTS = ["template", "full"] as const
export type Content = (typeof CONTENTS)[number]

const name = requiredText("Name", 80)
const title = requiredText("Title", 200)
const personName = z.string().transform((value) => value.slice(0, 200))

const labelSchema = z.object({ name: requiredText("Label", 40), color: z.enum(LABEL_COLORS) })

const cardSchema = z.object({
  /** Kept when importing a project. On a board joining another project, cards get new numbers. */
  number: z.int().min(1).max(1_000_000_000),
  title,
  description: z.string().max(20_000),
  priority: z.enum(PRIORITIES),
  dueDate: z.iso.date().nullable(),
  /** Missing from files made before this was kept. */
  doneAt: z.iso.datetime().nullable().default(null),
  archivedAt: z.iso.datetime().nullable().default(null),
  assignee: personName.nullable(),
  labels: z.array(z.string()).max(1_000),
  subtasks: z.array(z.object({ title, isDone: z.boolean() })).max(1_000),
  comments: z
    .array(
      z.object({
        author: personName.nullable(),
        body: requiredText("Comment", 5_000),
        createdAt: z.iso.datetime(),
      }),
    )
    .max(10_000),
})

const boardSchema = z.object({
  name,
  showDescriptions: z.boolean(),
  columns: z
    .array(
      z.object({
        name: requiredText("Name", 60),
        color: z.enum(LABEL_COLORS),
        isDone: z.boolean(),
        cards: z.array(cardSchema),
      }),
    )
    .max(200),
})

const shared = {
  format: z.literal(FORMAT),
  version: z.literal(FORMAT_VERSION),
  labels: z.array(labelSchema).max(1_000),
}

export const transferSchema = z.discriminatedUnion("kind", [
  z.object({
    ...shared,
    kind: z.literal("project"),
    project: z.object({ name, key: z.string().regex(/^[A-Z][A-Z0-9]{0,5}$/) }),
    boards: z.array(boardSchema).max(500),
  }),
  z.object({ ...shared, kind: z.literal("board"), board: boardSchema }),
])

export type Transfer = z.output<typeof transferSchema>
export type TransferOf<Kind extends Transfer["kind"]> = Extract<Transfer, { kind: Kind }>
export type TransferBoard = z.output<typeof boardSchema>
export type TransferLabel = z.output<typeof labelSchema>
