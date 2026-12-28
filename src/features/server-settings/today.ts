import type { db, Transaction } from "@/db"
import { getServerSettings } from "./queries"

/** The day it is for this server, like 2027-01-31. */
export async function getToday(source?: Transaction | typeof db) {
  const { timeZone } = await getServerSettings(source)
  // Swedish dates happen to be written this way.
  return new Date().toLocaleDateString("sv-SE", { timeZone })
}
