import { and, desc, eq, isNull, lt, or, sql } from "drizzle-orm"
import { db } from "@/db"
import { accessKey } from "@/db/schema"
import { hashKey } from "./key"

export async function listAccessKeys(userId: string) {
  return db.query.accessKey.findMany({
    columns: { id: true, name: true, canWrite: true, lastUsedAt: true },
    where: eq(accessKey.userId, userId),
    orderBy: desc(accessKey.createdAt),
  })
}

/** Who a key acts for, or null if there is no such key. Notes that it was used. */
export async function findKeyHolder(key: string) {
  const found = await db.query.accessKey.findFirst({
    columns: { id: true, name: true, canWrite: true, userId: true },
    where: eq(accessKey.keyHash, hashKey(key)),
  })
  if (!found) return null
  await db
    .update(accessKey)
    .set({ lastUsedAt: sql`now()`, updatedAt: sql`${accessKey.updatedAt}` })
    .where(
      and(
        eq(accessKey.id, found.id),
        // To the minute is enough, and spares a write for each of many quick requests.
        or(
          isNull(accessKey.lastUsedAt),
          lt(accessKey.lastUsedAt, sql`now() - interval '1 minute'`),
        ),
      ),
    )
  return found
}

export type AccessKey = Awaited<ReturnType<typeof listAccessKeys>>[number]
export type KeyHolder = NonNullable<Awaited<ReturnType<typeof findKeyHolder>>>
