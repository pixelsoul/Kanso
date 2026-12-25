"use client"

import { useState } from "react"
import { authClient } from "@/lib/auth-client"
import { useAuthSubmit } from "../use-auth-submit"
import { AuthForm } from "./auth-form"
import { NewPasswordFields } from "./new-password-fields"
import { UsernameHint } from "./username-hint"

/** Saves the new password, then signs in with it. */
export function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [password, setPassword] = useState("")
  const { submit, ...status } = useAuthSubmit(async () => {
    const reset = await authClient.resetPassword({ token, newPassword: password })
    return reset.error ? reset : authClient.signIn.email({ email, password })
  })

  return (
    <AuthForm submitLabel="Save and sign in" onSubmit={submit} {...status}>
      <UsernameHint email={email} />
      <NewPasswordFields label="New password" value={password} onValueChange={setPassword} />
    </AuthForm>
  )
}
