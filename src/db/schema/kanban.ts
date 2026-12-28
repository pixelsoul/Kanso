import { sql } from "drizzle-orm"
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { LABEL_COLORS } from "@/features/labels/colors"
import { PRIORITIES } from "@/features/cards/priorities"
import { user } from "./auth"
import { id, position, timestamps } from "./shared"

export const projectRole = pgEnum("project_role", ["admin", "member"])
export const cardPriority = pgEnum("card_priority", PRIORITIES)
export const labelColor = pgEnum("label_color", LABEL_COLORS)

const projectId = () =>
  uuid()
    .notNull()
    .references(() => project.id, { onDelete: "cascade" })

const cardId = () =>
  uuid()
    .notNull()
    .references(() => card.id, { onDelete: "cascade" })

export const project = pgTable("project", {
  id: id(),
  name: text().notNull(),
  /** Prefix of card codes, such as HOME in HOME-12. */
  key: text().notNull(),
  nextCardNumber: integer().notNull().default(1),
  ...timestamps,
})

export const projectMember = pgTable(
  "project_member",
  {
    projectId: projectId(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: projectRole().notNull().default("member"),
    /** Where this person has the project on their home page. Favorites come before the others. */
    position: position().notNull(),
    isFavorite: boolean().notNull().default(false),
    ...timestamps,
  },
  (table) => [primaryKey({ columns: [table.projectId, table.userId] }), index().on(table.userId)],
)

/** The link that lets people join a project. Each project has at most one. */
export const projectInvite = pgTable("project_invite", {
  projectId: projectId().primaryKey(),
  token: text().notNull().unique(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
  ...timestamps,
})

export const board = pgTable(
  "board",
  {
    id: id(),
    projectId: projectId(),
    name: text().notNull(),
    /** Whether cards show the start of their description. */
    showDescriptions: boolean().notNull().default(true),
    ...timestamps,
  },
  (table) => [index().on(table.projectId)],
)

export const boardColumn = pgTable(
  "board_column",
  {
    id: id(),
    boardId: uuid()
      .notNull()
      .references(() => board.id, { onDelete: "cascade" }),
    name: text().notNull(),
    position: position().notNull(),
    /** Of the marker next to the name. */
    color: labelColor().notNull().default("gray"),
    /** Cards in this column count as finished. */
    isDone: boolean().notNull().default(false),
    ...timestamps,
  },
  (table) => [index().on(table.boardId, table.position)],
)

export const card = pgTable(
  "card",
  {
    id: id(),
    projectId: projectId(),
    columnId: uuid()
      .notNull()
      .references(() => boardColumn.id, { onDelete: "cascade" }),
    number: integer().notNull(),
    title: text().notNull(),
    description: text().notNull().default(""),
    priority: cardPriority().notNull().default("none"),
    dueDate: date({ mode: "string" }),
    position: position().notNull(),
    createdById: text().references(() => user.id, { onDelete: "set null" }),
    /** A member of the project. */
    assigneeId: text().references(() => user.id, { onDelete: "set null" }),
    /** Someone else assigned it, and the assignee hasn't seen it in their list yet. */
    isNewToAssignee: boolean().notNull().default(false),
    /**
     * When it reached a column whose cards are done. Whether it is done depends on its column, so
     * only show this for cards in such a column. Null if unknown.
     */
    doneAt: timestamp({ withTimezone: true }),
    /** Off the board, but kept with everything on it. It goes back to its column when restored. */
    archivedAt: timestamp({ withTimezone: true }),
    /** When it last came back, so rules about old finished cards don't archive it again at once. */
    restoredAt: timestamp({ withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index().on(table.columnId, table.position),
    unique().on(table.projectId, table.number),
    index().on(table.assigneeId),
  ],
)

/** Labels belong to a project, so every board in it shares them. */
export const label = pgTable(
  "label",
  {
    id: id(),
    projectId: projectId(),
    name: text().notNull(),
    color: labelColor().notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("label_project_name_unique").on(table.projectId, sql`lower(${table.name})`),
  ],
)

export const cardLabel = pgTable(
  "card_label",
  {
    cardId: cardId(),
    labelId: uuid()
      .notNull()
      .references(() => label.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.cardId, table.labelId] }), index().on(table.labelId)],
)

export const subtask = pgTable(
  "subtask",
  {
    id: id(),
    cardId: cardId(),
    title: text().notNull(),
    isDone: boolean().notNull().default(false),
    ...timestamps,
  },
  (table) => [index().on(table.cardId)],
)

export const comment = pgTable(
  "comment",
  {
    id: id(),
    cardId: cardId(),
    authorId: text().references(() => user.id, { onDelete: "set null" }),
    /** For imported comments: who wrote it where it came from, who may not have an account here. */
    authorName: text(),
    /** The app that wrote it for them, if it wasn't they themselves. */
    via: text(),
    /** A rule of the board wrote it, so it has no author. */
    isAutomatic: boolean().notNull().default(false),
    body: text().notNull(),
    ...timestamps,
  },
  (table) => [index().on(table.cardId)],
)

/** The file itself is kept outside the database; see src/features/attachments/storage. */
export const attachment = pgTable(
  "attachment",
  {
    id: id(),
    cardId: cardId(),
    name: text().notNull(),
    /** In bytes. */
    size: bigint({ mode: "number" }).notNull(),
    uploadedById: text().references(() => user.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [index().on(table.cardId)],
)

/** The secret in a user's calendar feed address. Whoever has it can read that user's due cards. */
export const calendarFeed = pgTable("calendar_feed", {
  userId: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  token: text().notNull().unique(),
  ...timestamps,
})
