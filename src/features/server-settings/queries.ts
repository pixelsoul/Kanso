import { db, type Transaction } from "@/db"

/** Applies to everyone, so it needs no access check. */
export async function getServerSettings(source: Transaction | typeof db = db) {
  const saved = await source.query.serverSettings.findFirst({
    columns: { assignCardsToCreator: true, timeZone: true },
  })
  return {
    assignCardsToCreator: saved?.assignCardsToCreator ?? true,
    // Until an admin chooses one, that of the server itself. In a container this is usually UTC.
    timeZone: saved?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  }
}
