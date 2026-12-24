"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { inviteFrom, withInvite } from "@/features/members/invite-path"

/** Switches between signing in and signing up without losing the invite someone came with. */
export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  const token = inviteFrom(new URLSearchParams(useSearchParams()))
  return (
    <Link href={withInvite(href, token)} className="underline underline-offset-4">
      {children}
    </Link>
  )
}
