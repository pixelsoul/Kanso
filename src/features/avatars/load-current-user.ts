import { cache } from "react"
import { requireUser } from "@/lib/session"
import { getAvatar } from "./queries"

/** Cached per request, because the top bar and the account page both show it. */
export const loadCurrentUser = cache(async () => {
  const { id, name, email } = await requireUser()
  return { id, name, email, avatar: await getAvatar(id) }
})
