import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { env } from "@/lib/env"
import * as schema from "./schema"

// Hot reloading re-runs this module; keep one pool instead of leaking a new one each time.
const globalForDb = globalThis as unknown as { pool?: Pool }
const pool = globalForDb.pool ?? new Pool({ connectionString: env.DATABASE_URL })
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool

export type Database = NodePgDatabase<typeof schema>
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0]

export const db: Database = drizzle(pool, { schema, casing: "snake_case" })
