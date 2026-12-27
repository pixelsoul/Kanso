"use client"

import type { DragEndEvent } from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"
import { useAction } from "@/hooks/use-action"
import { useSyncedState } from "@/hooks/use-synced-state"
import { moveProject } from "./actions"
import type { ProjectSummary } from "./queries"

/** A list of projects that shows a move immediately and then saves it. */
export function useProjectOrder(serverProjects: ProjectSummary[]) {
  const { run, isPending } = useAction(moveProject)
  const [projects, setProjects] = useSyncedState(serverProjects, isPending)

  function moveOver({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return
    const indexOf = (id: unknown) => projects.findIndex((project) => project.id === id)
    const newIndex = indexOf(over.id)
    const moved = arrayMove(projects, indexOf(active.id), newIndex)
    setProjects(moved)
    run(
      { projectId: moved[newIndex].id, beforeProjectId: moved[newIndex + 1]?.id ?? null },
      { onError: () => setProjects(serverProjects) },
    )
  }

  return { projects, moveOver }
}
