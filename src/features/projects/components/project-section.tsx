import Link from "next/link"
import { Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MemberAvatars } from "@/features/avatars/components/member-avatars"
import { BoardList } from "@/features/boards/components/board-list"
import type { ProjectSummary } from "../queries"

/** A project on the home page, with all of its boards. */
export function ProjectSection({ project }: { project: ProjectSummary }) {
  const { id, name, boards, members } = project
  const headingId = `project-${id}`

  return (
    <section aria-labelledby={headingId} className="grid grid-cols-1 content-start gap-5">
      <div className="flex items-center gap-4">
        <h2 id={headingId} className="min-w-0 truncate text-xl font-semibold">
          <Link href={`/projects/${id}`} className="hover:underline">
            {name}
          </Link>
        </h2>
        <MemberAvatars members={members} />
        <Button variant="ghost" size="icon" className="-ml-2 text-muted-foreground" asChild>
          <Link href={`/projects/${id}/settings`} aria-label={`${name} settings`} title="Settings">
            <Settings />
          </Link>
        </Button>
      </div>
      <BoardList projectId={id} boards={boards} />
    </section>
  )
}
