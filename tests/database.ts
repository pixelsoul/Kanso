import { PGlite } from "@electric-sql/pglite"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"
import * as schema from "@/db/schema"

/** A real Postgres running in memory with the real migrations, so no server is needed. */
export async function createTestDatabase() {
  const db = drizzle(new PGlite(), { schema, casing: "snake_case" })
  await migrate(db, { migrationsFolder: "drizzle" })
  return db
}
