import type { Metadata } from "next"
import Link from "next/link"
import { connection } from "next/server"
import { Suspense } from "react"
import { AuthCard } from "@/features/auth/components/auth-card"
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form"
import { isEmailOn } from "@/features/email/queries"

export const metadata: Metadata = { title: "Forgot your password?" }

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      footer={
        <Link href="/sign-in" className="underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <Suspense>
        <ForgotPasswordContent />
      </Suspense>
    </AuthCard>
  )
}

async function ForgotPasswordContent() {
  await connection()
  if (await isEmailOn()) return <ForgotPasswordForm />
  return (
    <p className="text-muted-foreground">
      This server doesn&apos;t send email. Ask the person who runs it for a reset link.
    </p>
  )
}
