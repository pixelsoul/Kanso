import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { PersonRow } from "@/features/people/components/person-row"
import { listPeople } from "@/features/people/queries"
import { isServerAdmin } from "@/features/projects/access"
import { requireUser } from "@/lib/session"

export const metadata: Metadata = { title: "People" }

export default function PeoplePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <People />
    </Suspense>
  )
}

async function People() {
  const user = await requireUser()
  if (!(await isServerAdmin(user.id))) notFound()
  const people = await listPeople()

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-page py-8 sm:py-12">
      <div className="grid gap-1">
        <h1 className="text-3xl font-semibold">People</h1>
        <p className="text-muted-foreground">
          Everyone with an account on this server. If someone forgets their password, send them a
          reset link.
        </p>
      </div>
      <ul className="divide-y rounded-xl border">
        {people.map((person) => (
          <PersonRow key={person.id} person={person} isSelf={person.id === user.id} />
        ))}
      </ul>
    </div>
  )
}
