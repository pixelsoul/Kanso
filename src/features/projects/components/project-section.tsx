import type { ReactNode } from "react"
import Link from "next/link"
import { Settings } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { MemberAvatars } from "@/features/avatars/components/member-avatars"
import { BoardList } from "@/features/boards/components/board-list"
import type { ProjectSummary } from "../queries"
import { FavoriteButton } from "./favorite-button"

type ProjectSectionProps = { project: ProjectSummary; dragHandle: ReactNode }

/** A project on the home page, with all of its boards. */
export function ProjectSection({ project, dragHandle }: ProjectSectionProps) {
  const { id, name, boards, members } = project
  const headingId = `project-${id}`

  return (
    <section aria-labelledby={headingId} className="grid grid-cols-1 content-start gap-5">
      <div className="flex items-center gap-4">
        {dragHandle}
        <h2 id={headingId} className="min-w-0 truncate text-xl font-semibold">
          <Link href={`/projects/${id}`} className="hover:underline">
            {name}
          </Link>
        </h2>
        <MemberAvatars members={members} />
        <div className="-ml-2 flex shrink-0">
          <FavoriteButton project={project} />
          <Hint text="Settings">
            <Button variant="ghost" size="icon" className="text-muted-foreground" asChild>
              <Link href={`/projects/${id}/settings`} aria-label={`${name} settings`}>
                <Settings />
              </Link>
            </Button>
          </Hint>
        </div>
      </div>
      <BoardList projectId={id} boards={boards} />
    </section>
  )
}
