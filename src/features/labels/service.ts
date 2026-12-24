import { and, eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { cardLabel, label } from "@/db/schema"
import { requireCard, requireLabel, requireProject } from "@/features/projects/access"
import { AppError, isUniqueViolation, NotFoundError } from "@/lib/errors"
import type {
  createLabelOnCardSchema,
  createLabelSchema,
  deleteLabelSchema,
  setCardLabelSchema,
  updateLabelSchema,
} from "./schemas"

async function withUniqueName<T>(name: string, write: () => Promise<T>): Promise<T> {
  try {
    return await write()
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError(`This project already has a label called "${name}".`)
    }
    throw error
  }
}

export async function createLabel(userId: string, input: z.output<typeof createLabelSchema>) {
  await requireProject(userId, input.projectId)
  return withUniqueName(input.name, async () => {
    const [created] = await db.insert(label).values(input).returning({ id: label.id })
    return created
  })
}

/** Creates a label in the card's project and puts it on the card, as one step. */
export async function createLabelOnCard(
  userId: string,
  { cardId, ...fields }: z.output<typeof createLabelOnCardSchema>,
) {
  const { projectId } = await requireCard(userId, cardId)
  return withUniqueName(fields.name, () =>
    db.transaction(async (tx) => {
      const [created] = await tx
        .insert(label)
        .values({ ...fields, projectId })
        .returning({ id: label.id })
      await tx.insert(cardLabel).values({ cardId, labelId: created.id })
      return created
    }),
  )
}

export async function updateLabel(
  userId: string,
  { labelId, ...fields }: z.output<typeof updateLabelSchema>,
) {
  await requireLabel(userId, labelId)
  await withUniqueName(fields.name, () =>
    db.update(label).set(fields).where(eq(label.id, labelId)),
  )
}

export async function deleteLabel(userId: string, { labelId }: z.output<typeof deleteLabelSchema>) {
  await requireLabel(userId, labelId)
  await db.delete(label).where(eq(label.id, labelId))
}

export async function setCardLabel(
  userId: string,
  { cardId, labelId, attached }: z.output<typeof setCardLabelSchema>,
) {
  const [card, foundLabel] = await Promise.all([
    requireCard(userId, cardId),
    requireLabel(userId, labelId),
  ])
  if (card.projectId !== foundLabel.projectId) throw new NotFoundError("Label")

  if (attached) {
    await db.insert(cardLabel).values({ cardId, labelId }).onConflictDoNothing()
  } else {
    await db
      .delete(cardLabel)
      .where(and(eq(cardLabel.cardId, cardId), eq(cardLabel.labelId, labelId)))
  }
}
