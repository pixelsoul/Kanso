"use client"

import { useId, useState } from "react"
import { DndContext, DragOverlay } from "@dnd-kit/core"
import {
  rectSortingStrategy,
  SortableContext,
  verticalListSortingStrategy,
  type SortingStrategy,
} from "@dnd-kit/sortable"
import { useDragSensors } from "@/hooks/use-drag-sensors"
import { nearestToPointer } from "../nearest-to-pointer"
import type { ProjectSummary } from "../queries"
import { useProjectOrder } from "../use-project-order"
import { SortableProject } from "./sortable-project"

/** Very wide screens show projects side by side; only a single column copes with mixed heights. */
const sortingStrategy: SortingStrategy = (args) =>
  args.rects.some((rect) => rect?.left !== args.rects[0]?.left)
    ? rectSortingStrategy(args)
    : verticalListSortingStrategy(args)

/** Projects that can be dragged into another order. */
export function ProjectList({ projects: serverProjects }: { projects: ProjectSummary[] }) {
  const id = useId()
  const sensors = useDragSensors()
  const { projects, moveOver } = useProjectOrder(serverProjects)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const dragging = projects.find((project) => project.id === draggingId)

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={nearestToPointer}
      onDragStart={({ active }) => setDraggingId(String(active.id))}
      onDragCancel={() => setDraggingId(null)}
      onDragEnd={(event) => {
        setDraggingId(null)
        moveOver(event)
      }}
    >
      <SortableContext items={projects} strategy={sortingStrategy}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,72rem),1fr))] gap-x-12 gap-y-14">
          {projects.map((project) => (
            <SortableProject key={project.id} project={project} canMove={projects.length > 1} />
          ))}
        </div>
      </SortableContext>
      <DragOverlay>
        {dragging && (
          <p className="w-fit max-w-full truncate rounded-xl border bg-popover px-4 py-2 text-xl font-semibold shadow-lg">
            {dragging.name}
          </p>
        )}
      </DragOverlay>
    </DndContext>
  )
}
