import { TextField } from "@/components/shared/text-field"

export function ResendFields({ hasSecret }: { hasSecret: boolean }) {
  return (
    <TextField
      label="API key"
      name="secret"
      type="password"
      placeholder={hasSecret ? "Leave empty to keep the saved one" : "re_…"}
      autoComplete="new-password"
      required={!hasSecret}
    />
  )
}
