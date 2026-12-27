import { db } from "@/db"

const DEFAULTS = { assignCardsToCreator: true }

/** Applies to everyone, so it needs no access check. */
export async function getServerSettings() {
  const saved = await db.query.serverSettings.findFirst({ columns: { assignCardsToCreator: true } })
  return saved ?? DEFAULTS
}
