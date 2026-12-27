"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { ProjectSummary } from "../queries"
import { ProjectSection } from "./project-section"

type SortableProjectProps = {
  project: ProjectSummary
  /** False when there is nothing to change places with. */
  canMove: boolean
}

export function SortableProject({ project, canMove }: SortableProjectProps) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project.id, disabled: !canMove })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("min-w-0", isDragging && "opacity-40")}
    >
      <ProjectSection
        project={project}
        dragHandle={
          canMove && (
            <Hint text="Drag to move">
              <Button
                ref={setActivatorNodeRef}
                variant="ghost"
                size="icon-xs"
                // In the page's margin where there is room, so names line up with their boards.
                className="-mr-2 -ml-1.5 cursor-grab text-muted-foreground sm:-ml-9"
                {...attributes}
                {...listeners}
                aria-label={`Move project ${project.name}`}
              >
                <GripVertical className="size-4" />
              </Button>
            </Hint>
          )
        }
      />
    </div>
  )
}
