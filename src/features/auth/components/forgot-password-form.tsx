"use client"

import { useState } from "react"
import { TextField } from "@/components/shared/text-field"
import { authClient } from "@/lib/auth-client"
import { useAuthRequest } from "../use-auth-request"
import { AuthForm } from "./auth-form"

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("")
  const [isSent, setIsSent] = useState(false)
  const { submit, ...status } = useAuthRequest(
    () => authClient.requestPasswordReset({ email }),
    () => setIsSent(true),
  )

  if (isSent) {
    // The same whether or not there is an account, so this can't be used to find out.
    return (
      <p role="status" className="break-words text-muted-foreground">
        If {email} has an account here, a link is on its way. It works once, for an hour. If nothing
        arrives, look in your spam folder or check the address.
      </p>
    )
  }

  return (
    <AuthForm submitLabel="Send link" onSubmit={submit} {...status}>
      <p className="text-muted-foreground">You&apos;ll get a link to choose a new password.</p>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
    </AuthForm>
  )
}
