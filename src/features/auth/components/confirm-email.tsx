"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { APP_NAME } from "@/lib/app"
import { confirmEmail } from "../actions"
import { AuthCard } from "./auth-card"

/** Asks for a click, because some mail apps open every link in an email to check it. */
export function ConfirmEmail({ token, email }: { token: string; email: string }) {
  const { run, isPending } = useAction(confirmEmail)
  const [isDone, setIsDone] = useState(false)

  if (isDone) {
    return (
      <AuthCard title="Address confirmed">
        <div className="grid gap-6">
          <p className="break-words text-muted-foreground">You sign in with {email}.</p>
          <Button asChild>
            {/* A full page load, so pages that are kept alive don't show the earlier address. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/">Open {APP_NAME}</a>
          </Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Confirm your address">
      <div className="grid gap-6">
        <p className="break-words text-muted-foreground">
          Is {email} your address, for your {APP_NAME} account?
        </p>
        <Button
          disabled={isPending}
          onClick={() => run({ token }, { onSuccess: () => setIsDone(true) })}
        >
          Confirm address
        </Button>
      </div>
    </AuthCard>
  )
}
