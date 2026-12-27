"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import type { NavProjectData } from "@/features/projects/queries"
import { cn } from "@/lib/utils"
import { isWithin, NAV_LABEL, NAV_ROW } from "../nav-row"

/** A project with its boards, which show while you are in it or after opening it yourself. */
export function NavProject({ project }: { project: NavProjectData }) {
  const boardsId = useId()
  const pathname = usePathname()
  const [chosenOpen, setChosenOpen] = useState<boolean | null>(null)

  const href = `/projects/${project.id}`
  const boards = project.boards.map((board) => ({ ...board, href: `/boards/${board.id}` }))
  const isProjectPage = isWithin(pathname, href)
  const isOnBoard = boards.some((board) => isWithin(pathname, board.href))
  const isOpen = chosenOpen ?? (isProjectPage || isOnBoard)

  return (
    <li>
      <div className="relative">
        <Hint text={project.name} side="right" onlyIfCut>
          <Link
            href={href}
            aria-current={isProjectPage ? "page" : undefined}
            className={cn(
              NAV_ROW,
              "pr-10 nav-collapsed:pr-3",
              // Without its boards in view, the project stands in for the current one.
              isOnBoard && "nav-collapsed:bg-muted nav-collapsed:text-foreground",
              isOnBoard && !isOpen && "bg-muted text-foreground",
            )}
          >
            <span
              aria-hidden
              className="-mx-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/15 text-xs font-semibold text-foreground"
            >
              {Array.from(project.name)[0].toUpperCase()}
            </span>
            <span className={NAV_LABEL}>{project.name}</span>
          </Link>
        </Hint>
        {boards.length > 0 && (
          <Hint text={isOpen ? "Hide boards" : "Show boards"} side="right">
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-1 right-1 text-muted-foreground not-hover:aria-expanded:bg-transparent not-hover:aria-expanded:text-muted-foreground nav-collapsed:hidden"
              aria-label={`Boards of ${project.name}`}
              aria-expanded={isOpen}
              aria-controls={boardsId}
              onClick={() => setChosenOpen(!isOpen)}
            >
              <ChevronRight className={cn("transition-transform", isOpen && "rotate-90")} />
            </Button>
          </Hint>
        )}
      </div>
      <ul
        id={boardsId}
        hidden={!isOpen || boards.length === 0}
        className="mt-1 ml-6 grid grid-cols-1 gap-1 border-l pl-3 nav-collapsed:hidden [&[hidden]]:hidden"
      >
        {boards.map((board) => (
          <li key={board.id}>
            <Hint text={board.name} side="right" onlyIfCut>
              <Link
                href={board.href}
                aria-current={isWithin(pathname, board.href) ? "page" : undefined}
                className={cn(NAV_ROW, "h-9 font-normal")}
              >
                <span className="truncate">{board.name}</span>
              </Link>
            </Hint>
          </li>
        ))}
      </ul>
    </li>
  )
}
