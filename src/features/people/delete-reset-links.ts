import { and, eq, like } from "drizzle-orm"
import type { Transaction } from "@/db"
import { verification } from "@/db/schema"
import { resetIdentifier } from "./reset-token"

/** Someone's reset links stop working, whether they came by email or from an admin. */
export async function deleteResetLinks(tx: Transaction, personId: string) {
  await tx
    .delete(verification)
    .where(
      and(eq(verification.value, personId), like(verification.identifier, resetIdentifier("%"))),
    )
}
