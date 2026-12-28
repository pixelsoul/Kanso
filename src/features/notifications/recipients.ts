import { and, eq, inArray, isNull, ne, or, type SQL } from "drizzle-orm"
import type { Transaction } from "@/db"
import { card, comment, notificationChoice, projectMember } from "@/db/schema"
import type { CardNotice } from "./card-notice"
import type { NotificationKind } from "./kinds"
import { getNotificationRules } from "./queries"

type People = Pick<typeof card.$inferSelect, "id" | "assigneeId" | "createdById">

/** Who has something to do with a card. */
export async function peopleOnCard(tx: Transaction, notice: CardNotice, about: People) {
  const { kind } = notice
  if (kind === "reminded" && notice.to) return [notice.to]
  if (kind === "assigned" || kind === "reminded") return [about.assigneeId]
  const people = [about.assigneeId, about.createdById]
  if (kind !== "commented") return people
  const comments = await tx
    .selectDistinct({ authorId: comment.authorId })
    .from(comment)
    .where(eq(comment.cardId, about.id))
  return [...people, ...comments.map(({ authorId }) => authorId)]
}

/** The members among them who want this kind of notification, without whoever did it. */
export async function membersWanting(
  tx: Transaction,
  kind: NotificationKind,
  {
    projectId,
    actorId,
    among,
  }: { projectId: string; actorId: string | null; among: SQL | undefined },
) {
  const rule = (await getNotificationRules(tx))[kind]
  if (rule === "never") return []
  const isOn = eq(notificationChoice.isOn, true)
  const members = await tx
    .select({ id: projectMember.userId })
    .from(projectMember)
    .leftJoin(
      notificationChoice,
      and(eq(notificationChoice.userId, projectMember.userId), eq(notificationChoice.kind, kind)),
    )
    .where(
      and(
        eq(projectMember.projectId, projectId),
        actorId ? ne(projectMember.userId, actorId) : undefined,
        among,
        rule === "on" ? or(isOn, isNull(notificationChoice.isOn)) : isOn,
      ),
    )
  return members.map(({ id }) => id)
}

export const isOneOf = (people: (string | null)[]) =>
  inArray(
    projectMember.userId,
    people.filter((id) => id !== null),
  )

export const isProjectAdmin = eq(projectMember.role, "admin")
