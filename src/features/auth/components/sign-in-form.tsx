"use client"

import { useState } from "react"
import { TextField } from "@/components/shared/text-field"
import { authClient } from "@/lib/auth-client"
import { useAuthSubmit } from "../use-auth-submit"
import { AuthForm } from "./auth-form"

export function SignInForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { submit, ...status } = useAuthSubmit(() => authClient.signIn.email({ email, password }))

  return (
    <AuthForm submitLabel="Sign in" onSubmit={submit} {...status}>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onValueChange={setPassword}
      />
    </AuthForm>
  )
}
