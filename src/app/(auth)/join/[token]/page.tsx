import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import { AuthCard } from "@/features/auth/components/auth-card"
import { JoinButton } from "@/features/members/components/join-button"
import { withInvite } from "@/features/members/invite-path"
import { findInvitedProject } from "@/features/members/queries"
import { env } from "@/lib/env"
import { getSession } from "@/lib/session"

type Props = PageProps<"/join/[token]">

// The address is a secret, so browsers shouldn't pass it on and search engines shouldn't keep it.
export const metadata: Metadata = {
  title: "Join a project",
  referrer: "no-referrer",
  robots: { index: false },
}

export default function JoinPage({ params }: Props) {
  return (
    <Suspense>
      <Join params={params} />
    </Suspense>
  )
}

async function Join({ params }: Pick<Props, "params">) {
  const { token } = await params
  const [session, project] = await Promise.all([getSession(), findInvitedProject(token)])

  if (!project) {
    return (
      <AuthCard
        title="This invite link doesn't work any more"
        footer={
          <Link href="/" className="underline underline-offset-4">
            Go to the home page
          </Link>
        }
      >
        <p className="text-muted-foreground">
          It may have expired or been turned off. Ask the person who sent it for a new one.
        </p>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title={`Join ${project.name}`}
      footer={
        <p className="text-sm text-muted-foreground">
          {session ? `You're signed in as ${session.user.email}.` : "You'll come back here afterwards."}
        </p>
      }
    >
      <div className="grid gap-6">
        <p className="text-muted-foreground">
          You&apos;ve been invited to work on this project.
          {!session && " Sign in to join it."}
        </p>
        {session ? <JoinButton token={token} /> : <SignedOutChoices token={token} />}
      </div>
    </AuthCard>
  )
}

function SignedOutChoices({ token }: { token: string }) {
  return (
    <div className="grid gap-3">
      <Button asChild>
        <Link href={withInvite("/sign-in", token)}>Sign in</Link>
      </Button>
      {env.DISABLE_SIGNUPS ? (
        <p className="text-sm text-muted-foreground">
          New accounts are turned off on this server, so you need to have one already.
        </p>
      ) : (
        <Button variant="outline" asChild>
          <Link href={withInvite("/sign-up", token)}>Create an account</Link>
        </Button>
      )}
    </div>
  )
}
