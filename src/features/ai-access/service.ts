import { and, eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { accessKey } from "@/db/schema"
import { env } from "@/lib/env"
import { AppError } from "@/lib/errors"
import { hashKey, newKey } from "./key"
import type { createAccessKeySchema, deleteAccessKeySchema } from "./schemas"

// People manage only their own keys, so this needs no project access check.

const MAX_KEYS = 20

/** The only time the key itself is given out. */
export async function createAccessKey(
  userId: string,
  { name, canWrite }: z.output<typeof createAccessKeySchema>,
) {
  if ((await db.$count(accessKey, eq(accessKey.userId, userId))) >= MAX_KEYS) {
    throw new AppError(`You can have up to ${MAX_KEYS} keys. Remove one you don't use first.`)
  }
  const key = newKey()
  await db.insert(accessKey).values({ userId, name, canWrite, keyHash: hashKey(key) })
  return { key, url: new URL("/api/mcp", env.APP_URL).href }
}

export async function deleteAccessKey(
  userId: string,
  { keyId }: z.output<typeof deleteAccessKeySchema>,
) {
  await db.delete(accessKey).where(and(eq(accessKey.id, keyId), eq(accessKey.userId, userId)))
}
