"use client"

import { useId, useState } from "react"
import { TextField } from "@/components/shared/text-field"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ENCRYPTIONS, type Connection, type Encryption } from "../connection"

const OPTIONS: Record<Encryption, { label: string; port: string }> = {
  starttls: { label: "STARTTLS", port: "587" },
  tls: { label: "TLS", port: "465" },
  none: { label: "None", port: "25" },
}

type SmtpFieldsProps = {
  saved: Extract<Connection, { provider: "smtp" }> | undefined
  hasSecret: boolean
}

export function SmtpFields({ saved, hasSecret }: SmtpFieldsProps) {
  const encryptionId = useId()
  const [encryption, setEncryption] = useState(saved?.encryption ?? "starttls")
  const [port, setPort] = useState(String(saved?.port ?? OPTIONS.starttls.port))

  function choose(chosen: Encryption) {
    // Each has its usual port. One of their own choice stays.
    if (port === OPTIONS[encryption].port) setPort(OPTIONS[chosen].port)
    setEncryption(chosen)
  }

  return (
    <>
      <TextField
        label="Server"
        name="host"
        defaultValue={saved?.host}
        placeholder="smtp.example.com"
        autoComplete="off"
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor={encryptionId}>Encryption</Label>
          <Select
            name="encryption"
            value={encryption}
            onValueChange={(chosen) => choose(chosen as Encryption)}
          >
            <SelectTrigger id={encryptionId} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {ENCRYPTIONS.map((value) => (
                <SelectItem key={value} value={value}>
                  {OPTIONS[value].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <TextField
          label="Port"
          name="port"
          inputMode="numeric"
          value={port}
          onValueChange={setPort}
          required
        />
      </div>
      <TextField
        label="Username (optional)"
        name="username"
        defaultValue={saved?.username}
        autoComplete="off"
      />
      <TextField
        label="Password (optional)"
        name="secret"
        type="password"
        placeholder={hasSecret ? "Leave empty to keep the saved one" : undefined}
        autoComplete="new-password"
      />
    </>
  )
}
