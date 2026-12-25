import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core"
import { timestamps } from "./shared"

// Table shapes are dictated by Better Auth, except for `serverAdmin`.

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  ...timestamps,
})

const userId = () =>
  text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" })

/**
 * Who can help people back into their accounts. Separate from `user`, so nothing that edits a
 * user's own details can grant it.
 */
export const serverAdmin = pgTable("server_admin", { userId: userId().primaryKey(), ...timestamps })

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    userId: userId(),
    token: text().notNull().unique(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    ...timestamps,
  },
  (table) => [index().on(table.userId)],
)

export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    userId: userId(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    ...timestamps,
  },
  (table) => [index().on(table.userId)],
)

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [index().on(table.identifier)],
)
