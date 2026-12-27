"use client"

import { X } from "lucide-react"
import { useRouter } from "next/navigation"
import { FilterSelect } from "@/components/shared/filter-select"
import { Button } from "@/components/ui/button"
import { EVENT_KINDS, type EventKind } from "../events"
import { activityPath, type ActivityFilter } from "../filter"

type Option = { id: string; name: string }

type ActivityFiltersProps = {
  projectId: string
  filter: ActivityFilter
  boards: Option[]
  members: Option[]
}

const KINDS = Object.entries(EVENT_KINDS).map(([id, name]) => ({ id, name }))

export function ActivityFilters({ projectId, filter, boards, members }: ActivityFiltersProps) {
  const router = useRouter()
  /** Starts again from the newest, as the current place in the list may not be in the new one. */
  const change = (changes: ActivityFilter) =>
    router.replace(activityPath(projectId, { ...filter, before: undefined, ...changes }))

  return (
    <div className="flex flex-wrap items-center gap-3">
      {filter.cardId ? (
        <Button variant="secondary" onClick={() => change({ cardId: undefined })}>
          Only one card <X aria-label="Show all cards" />
        </Button>
      ) : (
        <FilterSelect
          label="Board"
          everything="All boards"
          options={boards}
          value={filter.boardId}
          onChange={(boardId) => change({ boardId })}
        />
      )}
      <FilterSelect
        label="Person"
        everything="Everyone"
        options={members}
        value={filter.actorId}
        onChange={(actorId) => change({ actorId })}
      />
      <FilterSelect
        label="Kind of activity"
        everything="All activity"
        options={KINDS}
        value={filter.kind}
        onChange={(kind) => change({ kind: kind as EventKind | undefined })}
      />
    </div>
  )
}
