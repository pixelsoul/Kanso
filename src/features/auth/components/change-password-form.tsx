"use client"

import { useState } from "react"
import { toast } from "sonner"
import { TextField } from "@/components/shared/text-field"
import { authClient } from "@/lib/auth-client"
import { useAuthRequest } from "../use-auth-request"
import { AuthForm } from "./auth-form"
import { NewPasswordFields } from "./new-password-fields"
import { UsernameHint } from "./username-hint"

export function ChangePasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  /** Gives the fields a new key after each change, which empties the repeated password too. */
  const [changes, setChanges] = useState(0)

  const { submit, ...status } = useAuthRequest(
    () => authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true }),
    () => {
      setCurrentPassword("")
      setNewPassword("")
      setChanges(changes + 1)
      toast.success("Password changed.")
    },
  )

  return (
    <div className="max-w-md">
      <AuthForm submitLabel="Change password" onSubmit={submit} {...status}>
        <UsernameHint email={email} />
        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          required
          value={currentPassword}
          onValueChange={setCurrentPassword}
        />
        <NewPasswordFields
          key={changes}
          label="New password"
          value={newPassword}
          onValueChange={setNewPassword}
        />
      </AuthForm>
    </div>
  )
}
