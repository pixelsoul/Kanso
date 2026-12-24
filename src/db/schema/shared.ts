import { customType, timestamp, uuid } from "drizzle-orm/pg-core"

export const id = () => uuid().primaryKey().defaultRandom()

export const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

/**
 * Fractional index for drag-and-drop order. Needs byte-order sorting: the database's usual
 * language-aware collation would sort upper and lower case letters differently from the library.
 */
export const position = customType<{ data: string }>({
  dataType: () => 'text COLLATE "C"',
})
