"use client"

import { useState } from "react"
import { TextField } from "@/components/shared/text-field"
import { authClient } from "@/lib/auth-client"
import { useAuthSubmit } from "../use-auth-submit"
import { AuthForm } from "./auth-form"
import { NewPasswordFields } from "./new-password-fields"

export function SignUpForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { submit, ...status } = useAuthSubmit(() =>
    authClient.signUp.email({ name, email, password }),
  )

  return (
    <AuthForm submitLabel="Create account" onSubmit={submit} {...status}>
      <TextField label="Name" autoComplete="name" required value={name} onValueChange={setName} />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onValueChange={setEmail}
      />
      <NewPasswordFields label="Password" value={password} onValueChange={setPassword} />
    </AuthForm>
  )
}
