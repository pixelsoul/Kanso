import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { AuthCard } from "@/features/auth/components/auth-card"
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form"
import { isEmailOn } from "@/features/email/queries"
import { findResetPerson } from "@/features/people/queries"

type Props = PageProps<"/reset-password/[token]">

// The address is a secret, so browsers shouldn't pass it on and search engines shouldn't keep it.
export const metadata: Metadata = {
  title: "Choose a new password",
  referrer: "no-referrer",
  robots: { index: false },
}

export default function ResetPasswordPage({ params }: Props) {
  return (
    <Suspense>
      <ResetPassword params={params} />
    </Suspense>
  )
}

async function ResetPassword({ params }: Pick<Props, "params">) {
  const { token } = await params
  const person = await findResetPerson(token)
  const footer = (
    <Link href="/sign-in" className="underline underline-offset-4">
      Go to sign in
    </Link>
  )

  if (!person) {
    const sendsEmail = await isEmailOn()
    return (
      <AuthCard title="This reset link doesn't work any more" footer={footer}>
        <p className="text-muted-foreground">
          It may have expired or been used already.{" "}
          {sendsEmail ? (
            <Link href="/forgot-password" className="underline underline-offset-4">
              Get a new one
            </Link>
          ) : (
            "Ask the person who runs this server for a new one."
          )}
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Choose a new password" footer={footer}>
      <div className="grid gap-6">
        <p className="break-words text-muted-foreground">
          For {person.email}. Saving it signs you out on all other devices.
        </p>
        <ResetPasswordForm token={token} email={person.email} />
      </div>
    </AuthCard>
  )
}
