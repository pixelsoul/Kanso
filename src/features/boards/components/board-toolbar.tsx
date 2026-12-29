"use client"

import { ListFilter, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PrioritySelect } from "@/features/cards/components/priority-select"
import { EMPTY_FILTER, isFiltering, type CardFilter } from "../card-filter"
import { LabelFilter } from "./label-filter"

type BoardToolbarProps = { filter: CardFilter; onFilterChange: (filter: CardFilter) => void }

export function BoardToolbar({ filter, onFilterChange }: BoardToolbarProps) {
  const change = (changes: Partial<CardFilter>) => onFilterChange({ ...filter, ...changes })

  return (
    <div role="search" className="flex flex-wrap items-center gap-3">
      <div className="relative w-full sm:w-56">
        <ListFilter className="absolute top-3 left-3 size-4 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Filter cards"
          placeholder="Filter cards"
          className="pl-9"
          value={filter.text}
          onChange={(event) => change({ text: event.target.value })}
        />
      </div>
      <LabelFilter selected={filter.labelIds} onChange={(labelIds) => change({ labelIds })} />
      <PrioritySelect
        ariaLabel="Filter by priority"
        anyLabel="Any priority"
        value={filter.priority}
        onChange={(priority) => change({ priority })}
      />
      {isFiltering(filter) && (
        <Button variant="ghost" onClick={() => onFilterChange(EMPTY_FILTER)}>
          <X /> Clear
        </Button>
      )}
    </div>
  )
}
