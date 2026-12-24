import type { Metadata } from "next"
import { Suspense } from "react"
import { AuthCard } from "@/features/auth/components/auth-card"
import { SignInForm } from "@/features/auth/components/sign-in-form"
import { SignUpLink } from "@/features/auth/components/sign-up-link"

export const metadata: Metadata = { title: "Sign in" }

export default function SignInPage() {
  return (
    <AuthCard
      title="Sign in"
      footer={
        <Suspense>
          <SignUpLink />
        </Suspense>
      }
    >
      <SignInForm />
    </AuthCard>
  )
}
