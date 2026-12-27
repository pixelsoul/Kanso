import { and, eq, sql } from "drizzle-orm"
import type { z } from "zod"
import { db } from "@/db"
import { boardTemplate } from "@/db/schema"
import { requireBoard, requireOwnTemplate } from "@/features/projects/access"
import { exportBoard } from "@/features/transfer/export-service"
import { AppError, isUniqueViolation } from "@/lib/errors"
import type { BoardSetup } from "./board-setup"
import type { deleteTemplateSchema, saveTemplateSchema, updateTemplateSchema } from "./schemas"

async function withUniqueName<T>(name: string | undefined, write: () => Promise<T>): Promise<T> {
  try {
    return await write()
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError(`You already have a template called "${name}".`)
    }
    throw error
  }
}

/** Keeps a copy of the board's setup, without its cards. */
export async function saveTemplate(
  userId: string,
  { boardId, replace, ...fields }: z.output<typeof saveTemplateSchema>,
) {
  await requireBoard(userId, boardId)
  const values = { ...fields, setup: await readSetup(userId, boardId) }
  if (replace) {
    const replaced = await db
      .update(boardTemplate)
      .set(values)
      .where(
        and(
          eq(boardTemplate.ownerId, userId),
          eq(sql`lower(${boardTemplate.name})`, sql`lower(${fields.name})`),
        ),
      )
      .returning({ id: boardTemplate.id })
    if (replaced.length > 0) return
  }
  await withUniqueName(fields.name, () =>
    db.insert(boardTemplate).values({ ...values, ownerId: userId }),
  )
}

/** The same as in an exported template: every column, and the labels its cards use. */
async function readSetup(userId: string, boardId: string): Promise<BoardSetup> {
  const { board, labels } = await exportBoard(userId, boardId, "template")
  if (board.columns.length === 0) throw new AppError("Add a column to this board first.")
  return {
    showDescriptions: board.showDescriptions,
    columns: board.columns.map(({ name, color, isDone }) => ({ name, color, isDone })),
    labels,
  }
}

export async function updateTemplate(
  userId: string,
  { templateId, ...changes }: z.output<typeof updateTemplateSchema>,
) {
  await requireOwnTemplate(userId, templateId)
  await withUniqueName(changes.name, () =>
    db.update(boardTemplate).set(changes).where(eq(boardTemplate.id, templateId)),
  )
}

export async function deleteTemplate(
  userId: string,
  { templateId }: z.output<typeof deleteTemplateSchema>,
) {
  await requireOwnTemplate(userId, templateId)
  await db.delete(boardTemplate).where(eq(boardTemplate.id, templateId))
}
