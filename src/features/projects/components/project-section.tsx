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
    <section
      aria-labelledby={headingId}
      className="grid grid-cols-1 gap-6 rounded-2xl border bg-card p-6 sm:p-8"
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-lg font-semibold"
        >
          {Array.from(name)[0].toUpperCase()}
        </span>
        <div className="min-w-0">
          <h2 id={headingId} className="truncate text-lg font-semibold">
            <Link href={`/projects/${id}`} className="hover:underline">
              {name}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">
            {boards.length === 0 ? "No" : boards.length} {boards.length === 1 ? "board" : "boards"}
          </p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <MemberAvatars members={members} />
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/projects/${id}/settings`} aria-label={`${name} settings`} title="Settings">
              <Settings />
            </Link>
          </Button>
        </div>
      </div>
      <BoardList projectId={id} boards={boards} />
    </section>
  )
}
