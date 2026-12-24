"use client"

import { useId, type ComponentProps } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type TextFieldProps = Omit<ComponentProps<typeof Input>, "id" | "onChange"> & {
  label: string
  onValueChange?: (value: string) => void
}

export function TextField({ label, onValueChange, ...inputProps }: TextFieldProps) {
  const id = useId()
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} onChange={(event) => onValueChange?.(event.target.value)} {...inputProps} />
    </div>
  )
}
