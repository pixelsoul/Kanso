import { notFound } from "next/navigation"
import { cache } from "react"
import { orNotFound } from "@/lib/page"
import { requireUser } from "@/lib/session"
import { requireProject } from "./access"
import { getProject } from "./queries"

/** For pages: the project and the user's role in it. Cached per request, as titles need it too. */
export const loadProject = cache(async (projectId: string) => {
  const user = await requireUser()
  const { role } = await orNotFound(projectId, () => requireProject(user.id, projectId))
  const project = (await getProject(projectId)) ?? notFound()
  return { ...project, isAdmin: role === "admin" }
})
