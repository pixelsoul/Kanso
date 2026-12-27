import { eq, sql } from "drizzle-orm"
import type { z } from "zod"
import { db, type Transaction } from "@/db"
import { label, project, user } from "@/db/schema"
import { record } from "@/features/activity/record"
import { addMember } from "@/features/members/add-member"
import { requireProject } from "@/features/projects/access"
import { AppError } from "@/lib/errors"
import { readFile } from "./file"
import type { Transfer, TransferBoard, TransferLabel, TransferOf } from "./format"
import { insertBoards } from "./insert-boards"
import type { importBoardSchema, importProjectSchema } from "./schemas"

/** Adds the file's project as a new one. Whoever imports it is its only member. */
export async function importProject(
  userId: string,
  { file }: z.output<typeof importProjectSchema>,
) {
  const { project: details, labels, boards } = await read(file, "project")
  const numbers = cardsIn(boards).map((card) => card.number)
  if (new Set(numbers).size !== numbers.length) {
    throw new AppError("This file has two cards with the same number, so it can't be imported.")
  }
  const nextCardNumber = numbers.reduce((highest, number) => Math.max(highest, number), 0) + 1

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(project)
      .values({ ...details, nextCardNumber })
      .returning({ id: project.id })
    await addMember(tx, { projectId: created.id, userId, role: "admin" })
    await insertBoards(tx, boards, {
      projectId: created.id,
      importer: await findImporter(tx, userId),
      labelIds: await addLabels(tx, created.id, labels),
    })
    await record(tx, userId, { projectId: created.id }, { type: "project.imported" })
    return created
  })
}

/** Adds the file's board to a project, next to what is already there. */
export async function importBoard(
  userId: string,
  { projectId, file }: z.output<typeof importBoardSchema>,
) {
  await requireProject(userId, projectId)
  const { board, labels } = await read(file, "board")

  return db.transaction(async (tx) => {
    const renumbered = await renumberCards(tx, projectId, board)
    const [id] = await insertBoards(tx, [renumbered], {
      projectId,
      importer: await findImporter(tx, userId),
      labelIds: await addLabels(tx, projectId, labels),
    })
    const place = { projectId, boardId: id, boardName: board.name }
    await record(tx, userId, place, { type: "board.imported" })
    return { id }
  })
}

const WRONG_KIND = {
  project: "This file holds one board. Open the project it should go in and import it there.",
  board: "This file holds a whole project. Import it from the home page.",
}

async function read<Kind extends Transfer["kind"]>(file: File, kind: Kind) {
  const transfer = readFile(await file.bytes())
  if (transfer.kind !== kind) throw new AppError(WRONG_KIND[kind])
  return transfer as TransferOf<Kind>
}

const cardsIn = (boards: TransferBoard[]) =>
  boards.flatMap((board) => board.columns.flatMap((column) => column.cards))

/** Gives the cards the project's next numbers, in the order they had. */
async function renumberCards(
  tx: Transaction,
  projectId: string,
  board: TransferBoard,
): Promise<TransferBoard> {
  const cards = cardsIn([board]).toSorted((a, b) => a.number - b.number)
  const [{ next }] = await tx
    .update(project)
    .set({ nextCardNumber: sql`${project.nextCardNumber} + ${cards.length}` })
    .where(eq(project.id, projectId))
    .returning({ next: project.nextCardNumber })
  const first = next - cards.length
  const numbers = new Map(cards.map((card, index) => [card, first + index]))
  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      cards: column.cards.map((card) => ({ ...card, number: numbers.get(card)! })),
    })),
  }
}

async function findImporter(tx: Transaction, userId: string) {
  const [found] = await tx
    .select({ id: user.id, name: user.name })
    .from(user)
    .where(eq(user.id, userId))
  return found
}

/** Reuses the project's labels with the same name. Returns ids by lower-case name. */
async function addLabels(tx: Transaction, projectId: string, labels: TransferLabel[]) {
  if (labels.length > 0) {
    await tx
      .insert(label)
      .values(labels.map((fields) => ({ ...fields, projectId })))
      .onConflictDoNothing()
  }
  const all = await tx
    .select({ id: label.id, name: label.name })
    .from(label)
    .where(eq(label.projectId, projectId))
  return new Map(all.map(({ id, name }) => [name.toLowerCase(), id]))
}
