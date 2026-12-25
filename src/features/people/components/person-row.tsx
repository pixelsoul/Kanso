import { PersonSummary } from "@/features/avatars/components/person-summary"
import type { Person } from "../queries"
import { ResetPasswordButton } from "./reset-password-button"

export function PersonRow({ person, isSelf }: { person: Person; isSelf: boolean }) {
  return (
    <li className="flex min-h-18 items-center gap-4 px-5 py-3.5">
      <PersonSummary person={person} isSelf={isSelf} />
      <div className="ml-auto flex shrink-0 items-center gap-4">
        {person.isServerAdmin && <span className="text-sm text-muted-foreground">Server admin</span>}
        {!isSelf && <ResetPasswordButton personId={person.id} name={person.name} />}
      </div>
    </li>
  )
}
