import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { AuthCard } from "@/features/auth/components/auth-card"
import { ConfirmEmail } from "@/features/auth/components/confirm-email"
import { findConfirmation } from "@/features/auth/queries"

type Props = PageProps<"/confirm-email/[token]">

// The address is a secret, so browsers shouldn't pass it on and search engines shouldn't keep it.
export const metadata: Metadata = {
  title: "Confirm your address",
  referrer: "no-referrer",
  robots: { index: false },
}

export default function ConfirmEmailPage({ params }: Props) {
  return (
    <Suspense>
      <Confirmation params={params} />
    </Suspense>
  )
}

async function Confirmation({ params }: Pick<Props, "params">) {
  const { token } = await params
  const confirmation = await findConfirmation(token)
  if (confirmation) return <ConfirmEmail token={token} email={confirmation.email} />
  return (
    <AuthCard
      title="This link doesn't work any more"
      footer={
        <Link href="/account" className="underline underline-offset-4">
          Go to your account
        </Link>
      }
    >
      <p className="text-muted-foreground">
        It may have expired, been used already or been replaced by a newer one. You can ask for
        another in your account.
      </p>
    </AuthCard>
  )
}
