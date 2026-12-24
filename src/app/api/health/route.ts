import { sql } from "drizzle-orm"
import { connection } from "next/server"
import { db } from "@/db"

/** Used by Docker to tell whether the app is up and can reach its database. */
export async function GET() {
  await connection()
  try {
    await db.execute(sql`select 1`)
    return Response.json({ status: "ok" })
  } catch {
    return Response.json({ status: "database unreachable" }, { status: 503 })
  }
}
