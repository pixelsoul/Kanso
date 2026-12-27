import { asc, eq, sql } from "drizzle-orm"
import { db } from "@/db"
import { boardTemplate, user } from "@/db/schema"
import { canUseTemplate, requireTemplate } from "@/features/projects/access"
import { BUILT_IN_TEMPLATES, isBuiltIn } from "./built-in"

/** What a new board made from this template gets. */
export async function getSetup(userId: string, templateId: string) {
  if (isBuiltIn(templateId)) return BUILT_IN_TEMPLATES[templateId].setup
  return (await requireTemplate(userId, templateId)).setup
}

/** The user's own templates, and those others share. */
export async function listTemplates(userId: string) {
  return db
    .select({
      id: boardTemplate.id,
      name: boardTemplate.name,
      setup: boardTemplate.setup,
      isShared: boardTemplate.isShared,
      isOwn: sql<boolean>`${boardTemplate.ownerId} = ${userId}`,
      ownerName: user.name,
    })
    .from(boardTemplate)
    .innerJoin(user, eq(user.id, boardTemplate.ownerId))
    .where(canUseTemplate(userId))
    .orderBy(asc(sql`lower(${boardTemplate.name})`), asc(boardTemplate.id))
}

export async function listOwnTemplateNames(userId: string) {
  return db
    .select({ name: boardTemplate.name, isShared: boardTemplate.isShared })
    .from(boardTemplate)
    .where(eq(boardTemplate.ownerId, userId))
}

export type TemplateData = Awaited<ReturnType<typeof listTemplates>>[number]
export type OwnTemplateName = Awaited<ReturnType<typeof listOwnTemplateNames>>[number]
