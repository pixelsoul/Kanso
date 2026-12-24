"use client"

import { Checkbox } from "@/components/ui/checkbox"
import type { LabelData } from "@/features/boards/queries"
import { LabelBadge } from "./label-badge"

type LabelOptionProps = {
  label: LabelData
  isChecked: boolean
  disabled?: boolean
  onChange: (isChecked: boolean) => void
}

export function LabelOption({ label, isChecked, disabled, onChange }: LabelOptionProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-muted">
      <Checkbox checked={isChecked} disabled={disabled} onCheckedChange={() => onChange(!isChecked)} />
      <LabelBadge label={label} />
    </label>
  )
}
