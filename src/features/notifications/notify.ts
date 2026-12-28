import { eq } from "drizzle-orm"
import type { Transaction } from "@/db"
import { AN_AUTOMATION } from "@/features/activity/who-did"
import { currentVia, isAutomatic } from "@/features/activity/via"
import { board, boardColumn, card, project, user } from "@/db/schema"
import { cardPath } from "@/features/cards/card-path"
import { getActiveSettings } from "@/features/email/queries"
import { queueEmails } from "@/features/email/outbox"
import type { Message } from "@/features/email/message"
import { describeNotice, quoteOf, type CardNotice } from "./card-notice"
import { isOneOf, isProjectAdmin, membersWanting, peopleOnCard } from "./recipients"

// Call these after the change, in its transaction.

async function nameOf(tx: Transaction, userId: string | null) {
  if (!userId || isAutomatic()) return AN_AUTOMATION
  const [{ name }] = await tx.select({ name: user.name }).from(user).where(eq(user.id, userId))
  const via = currentVia()
  return via ? `${name} (through ${via})` : name
}

async function queueFor(tx: Transaction, people: string[], projectId: string, message: Message) {
  await queueEmails(
    tx,
    people.map((userId) => ({ userId, projectId, message })),
  )
}

/** Tells the people who have something to do with a card. */
export async function notifyAboutCard(
  tx: Transaction,
  actorId: string | null,
  cardId: string,
  ...notices: CardNotice[]
) {
  if (notices.length === 0 || !(await getActiveSettings(tx))) return
  const [about] = await tx
    .select({
      id: card.id,
      number: card.number,
      title: card.title,
      assigneeId: card.assigneeId,
      createdById: card.createdById,
      board: { id: board.id, name: board.name },
      project: { id: project.id, name: project.name, key: project.key },
    })
    .from(card)
    .innerJoin(boardColumn, eq(boardColumn.id, card.columnId))
    .innerJoin(board, eq(board.id, boardColumn.boardId))
    .innerJoin(project, eq(project.id, card.projectId))
    .where(eq(card.id, cardId))
  const who = await nameOf(tx, actorId)

  for (const notice of notices) {
    const people = await membersWanting(tx, notice.kind, {
      projectId: about.project.id,
      actorId,
      among: isOneOf(await peopleOnCard(tx, notice, about)),
    })
    await queueFor(tx, people, about.project.id, {
      heading: describeNotice(notice, who, `${about.project.key}-${about.number}`),
      title: about.title,
      place: [about.project.name, about.board.name],
      quote: quoteOf(notice),
      button: { label: "Open card", path: cardPath(about.board.id, about.id) },
    })
  }
}

/** Tells the project's admins about someone new. */
export async function notifyAboutJoining(tx: Transaction, newMemberId: string, projectId: string) {
  if (!(await getActiveSettings(tx))) return
  const people = await membersWanting(tx, "joined", {
    projectId,
    actorId: newMemberId,
    among: isProjectAdmin,
  })
  const [{ name }] = await tx
    .select({ name: project.name })
    .from(project)
    .where(eq(project.id, projectId))
  await queueFor(tx, people, projectId, {
    heading: `${await nameOf(tx, newMemberId)} joined ${name}`,
    button: { label: "Open project", path: `/projects/${projectId}` },
  })
}
