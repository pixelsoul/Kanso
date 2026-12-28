import { randomUUID } from "node:crypto"
import { eq, sql } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { serverAdmin, user, verification } from "@/db/schema"
import { requireServerAdmin } from "@/features/projects/access"
import { env } from "@/lib/env"
import { AppError, NotFoundError } from "@/lib/errors"
import { deleteResetLinks } from "./delete-reset-links"
import { newResetToken, resetUrl } from "./reset-token"
import type { createResetLinkSchema } from "./schemas"

/**
 * Makes a link that lets someone choose a new password once. Their earlier links stop working;
 * their current password keeps working until they use the new one.
 */
export async function createResetLink(
  userId: string,
  { personId }: z.output<typeof createResetLinkSchema>,
) {
  await requireServerAdmin(userId)
  // Otherwise anyone at an admin's unlocked computer could skip the check of the current password.
  if (personId === userId) throw new AppError("Change your own password on your account page.")
  const person = await db.query.user.findFirst({
    columns: { id: true },
    where: eq(user.id, personId),
  })
  if (!person) throw new NotFoundError("Person")

  const { token, identifier, expiresAt } = newResetToken()
  await db.transaction(async (tx) => {
    await deleteResetLinks(tx, person.id)
    await tx
      .insert(verification)
      .values({ id: randomUUID(), identifier, value: person.id, expiresAt })
  })
  return { url: resetUrl(token, env.APP_URL), expiresAt }
}

/** Runs for every new account: the first one on a server becomes its admin. */
export async function claimServer(userId: string) {
  await db.execute(sql`
    insert into ${serverAdmin} (user_id)
    select ${userId} where not exists (select 1 from ${serverAdmin})
    on conflict do nothing`)
}
