"use client"

import { useState } from "react"
import { inviteFrom, joinPath } from "@/features/members/invite-path"

type AuthResponse = { error: { message?: string } | null }

/**
 * Shared by the sign-in and sign-up forms: submit, show the error, or continue into the app, back
 * to the invite if they came from one.
 */
export function useAuthSubmit(request: () => Promise<AuthResponse>) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setIsPending(true)
    try {
      const response = await request()
      if (!response.error) {
        // A full page load: Next.js keeps visited pages alive, and this one holds a password.
        const token = inviteFrom(new URLSearchParams(window.location.search))
        window.location.replace(token ? joinPath(token) : "/")
        return
      }
      setError(response.error.message ?? "That didn't work. Please try again.")
    } catch {
      setError("Couldn't reach the server. Please try again.")
    }
    setIsPending(false)
  }

  return { submit, error, isPending }
}
