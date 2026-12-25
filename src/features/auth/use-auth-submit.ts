"use client"

import { inviteFrom, joinPath } from "@/features/members/invite-path"
import { useAuthRequest } from "./use-auth-request"

/**
 * Shared by the sign-in and sign-up forms: submit, show the error, or continue into the app, back
 * to the invite if they came from one.
 */
export const useAuthSubmit = (request: Parameters<typeof useAuthRequest>[0]) =>
  useAuthRequest(request, () => {
    // A full page load: Next.js keeps visited pages alive, and this one holds a password.
    const token = inviteFrom(new URLSearchParams(window.location.search))
    window.location.replace(token ? joinPath(token) : "/")
    return true
  })
