"use client"

import { useState } from "react"

type AuthResponse = { error: { code?: string; message?: string } | null }

/**
 * Submits a form to Better Auth and keeps the error to show. When `onSuccess` returns true, the
 * form stays pending because it is about to leave the page.
 */
export function useAuthRequest(
  request: () => Promise<AuthResponse>,
  onSuccess: () => boolean | void,
) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setIsPending(true)
    try {
      const response = await request()
      if (response.error) setError(messageFor(response.error))
      else if (onSuccess()) return
    } catch {
      setError("Couldn't reach the server. Please try again.")
    }
    setIsPending(false)
  }

  return { submit, error, isPending }
}

function messageFor({ code, message }: NonNullable<AuthResponse["error"]>) {
  if (code === "INVALID_PASSWORD") return "Your current password isn't right."
  return message ?? "That didn't work. Please try again."
}
