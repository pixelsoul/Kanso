import { and, eq } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { cardLabel, label } from "@/db/schema"
import { record } from "@/features/activity/record"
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
  const { place } = await requireProject(userId, input.projectId)
  return withUniqueName(input.name, () =>
    db.transaction(async (tx) => {
      const [created] = await tx.insert(label).values(input).returning({ id: label.id })
      await record(tx, userId, place, { type: "label.created", name: input.name })
      return created
    }),
  )
}

/** Creates a label in the card's project and puts it on the card, as one step. */
export async function createLabelOnCard(
  userId: string,
  { cardId, ...fields }: z.output<typeof createLabelOnCardSchema>,
) {
  const { projectId, place } = await requireCard(userId, cardId)
  return withUniqueName(fields.name, () =>
    db.transaction(async (tx) => {
      const [created] = await tx
        .insert(label)
        .values({ ...fields, projectId })
        .returning({ id: label.id })
      await tx.insert(cardLabel).values({ cardId, labelId: created.id })
      await record(tx, userId, { projectId }, { type: "label.created", name: fields.name })
      await record(tx, userId, place, { type: "card.labeled", name: fields.name })
      return created
    }),
  )
}

export async function updateLabel(
  userId: string,
  { labelId, ...fields }: z.output<typeof updateLabelSchema>,
) {
  const { place, name, color } = await requireLabel(userId, labelId)
  await withUniqueName(fields.name, () =>
    db.transaction(async (tx) => {
      await tx.update(label).set(fields).where(eq(label.id, labelId))
      if (fields.name !== name) {
        await record(tx, userId, place, { type: "label.renamed", from: name, to: fields.name })
      }
      if (fields.color !== color) {
        await record(tx, userId, place, { type: "label.recolored", name: fields.name })
      }
    }),
  )
}

export async function deleteLabel(userId: string, { labelId }: z.output<typeof deleteLabelSchema>) {
  const { place, name } = await requireLabel(userId, labelId)
  await db.transaction(async (tx) => {
    await tx.delete(label).where(eq(label.id, labelId))
    await record(tx, userId, place, { type: "label.deleted", name })
  })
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

  await db.transaction(async (tx) => {
    const changed = attached
      ? await tx.insert(cardLabel).values({ cardId, labelId }).onConflictDoNothing().returning()
      : await tx
          .delete(cardLabel)
          .where(and(eq(cardLabel.cardId, cardId), eq(cardLabel.labelId, labelId)))
          .returning()
    if (changed.length === 0) return
    const type = attached ? "card.labeled" : "card.unlabeled"
    await record(tx, userId, card.place, { type, name: foundLabel.name })
  })
}
