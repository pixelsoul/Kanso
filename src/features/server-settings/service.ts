import type { z } from "zod"
import { db } from "@/db"
import { serverSettings } from "@/db/schema"
import { requireServerAdmin } from "@/features/projects/access"
import type { updateServerSettingsSchema } from "./schemas"

export async function updateServerSettings(
  userId: string,
  changes: z.output<typeof updateServerSettingsSchema>,
) {
  await requireServerAdmin(userId)
  await db
    .insert(serverSettings)
    .values(changes)
    .onConflictDoUpdate({ target: serverSettings.id, set: { ...changes, updatedAt: new Date() } })
}
