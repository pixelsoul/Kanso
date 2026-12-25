import { eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { user } from "@/db/schema"
import type { renameUserSchema } from "./schemas"

// People change only their own account, so this needs no project access check.

export async function renameUser(userId: string, { name }: z.output<typeof renameUserSchema>) {
  await db.update(user).set({ name }).where(eq(user.id, userId))
}
