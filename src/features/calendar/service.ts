import { randomBytes } from "node:crypto"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { calendarFeed } from "@/db/schema"

// A feed belongs to the signed-in user alone, so these need no project access check.

/** Creates the user's feed link. An existing link is replaced and stops working. */
export async function createFeedLink(userId: string) {
  const token = randomBytes(32).toString("base64url")
  await db
    .insert(calendarFeed)
    .values({ userId, token })
    .onConflictDoUpdate({ target: calendarFeed.userId, set: { token } })
}

export async function deleteFeedLink(userId: string) {
  await db.delete(calendarFeed).where(eq(calendarFeed.userId, userId))
}
