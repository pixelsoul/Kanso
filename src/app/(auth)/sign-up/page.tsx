import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"
import { AuthCard } from "@/features/auth/components/auth-card"
import { AuthLink } from "@/features/auth/components/auth-link"
import { SignUpForm } from "@/features/auth/components/sign-up-form"
import { env } from "@/lib/env"

export const metadata: Metadata = { title: "Create account" }

export default function SignUpPage() {
  return (
    <AuthCard
      title="Create account"
      footer={
        <Suspense>
          <AuthLink href="/sign-in">Sign in instead</AuthLink>
        </Suspense>
      }
    >
      <Suspense>
        <SignUpContent />
      </Suspense>
    </AuthCard>
  )
}

async function SignUpContent() {
  // Read the setting when the page is opened, not when the image was built.
  await connection()
  if (env.DISABLE_SIGNUPS) {
    return <p className="text-muted-foreground">New accounts are turned off on this server.</p>
  }
  return <SignUpForm />
}
