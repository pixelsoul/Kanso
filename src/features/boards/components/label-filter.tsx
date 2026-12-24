"use client"

import { Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LabelBadge } from "@/features/labels/components/label-badge"
import { useBoard } from "./board-context"

type LabelFilterProps = { selected: string[]; onChange: (labelIds: string[]) => void }

export function LabelFilter({ selected, onChange }: LabelFilterProps) {
  const { labels } = useBoard()
  if (labels.length === 0) return null

  const toggle = (labelId: string, isChecked: boolean) =>
    onChange(isChecked ? [...selected, labelId] : selected.filter((id) => id !== labelId))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Tag /> Labels {selected.length > 0 && `(${selected.length})`}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {labels.map((label) => (
          <DropdownMenuCheckboxItem
            key={label.id}
            checked={selected.includes(label.id)}
            onCheckedChange={(isChecked) => toggle(label.id, isChecked)}
            onSelect={(event) => event.preventDefault()}
          >
            <LabelBadge label={label} />
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
