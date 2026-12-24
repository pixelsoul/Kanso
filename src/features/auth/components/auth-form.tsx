import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

type AuthFormProps = {
  submitLabel: string
  error: string | null
  isPending: boolean
  onSubmit: (event: React.FormEvent) => void
  children: ReactNode
}

export function AuthForm({ submitLabel, error, isPending, onSubmit, children }: AuthFormProps) {
  return (
    <form className="grid gap-6" onSubmit={onSubmit}>
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {submitLabel}
      </Button>
    </form>
  )
}
