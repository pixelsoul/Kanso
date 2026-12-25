"use client"

import { useState } from "react"
import { TextField } from "@/components/shared/text-field"

type NewPasswordFieldsProps = {
  label: string
  value: string
  onValueChange: (value: string) => void
}

/** A new password, typed twice: without email, a typo here would lock someone out. */
export function NewPasswordFields({ label, value, onValueChange }: NewPasswordFieldsProps) {
  const [repeated, setRepeated] = useState("")
  const mismatch = repeated === value ? "" : "The passwords don't match."
  const shared = { type: "password", autoComplete: "new-password", required: true }

  return (
    <>
      <TextField
        {...shared}
        label={`${label} (at least 8 characters)`}
        minLength={8}
        maxLength={128}
        value={value}
        onValueChange={onValueChange}
      />
      <TextField
        {...shared}
        // The browser then refuses to submit the form and shows this message at the field.
        ref={(input) => input?.setCustomValidity(mismatch)}
        label={`Repeat ${label.toLowerCase()}`}
        value={repeated}
        onValueChange={setRepeated}
      />
    </>
  )
}
