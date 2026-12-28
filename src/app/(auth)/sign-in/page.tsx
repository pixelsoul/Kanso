import type { Metadata } from "next"
import { Suspense } from "react"
import { AuthCard } from "@/features/auth/components/auth-card"
import { ForgotPassword } from "@/features/auth/components/forgot-password"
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
      <div className="grid gap-6">
        <SignInForm />
        <Suspense>
          <ForgotPassword />
        </Suspense>
      </div>
    </AuthCard>
  )
}
