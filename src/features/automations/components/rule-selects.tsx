"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { PRIORITIES, PRIORITY_DISPLAY, type Priority } from "@/features/cards/priorities"
import type { RuleOptions } from "../rule-options"

// The menus that more than one part of a rule needs.

type PickProps<T> = { value: T; onChange: (value: T) => void }
type FromBoardProps<T = string> = PickProps<T> & { options: RuleOptions }

export const ColumnSelect = ({ options, ...props }: FromBoardProps) => (
  <ChoiceSelect label="Column" placeholder="Choose a column" options={options.columns} {...props} />
)

export const LabelSelect = ({ options, ...props }: FromBoardProps) => (
  <ChoiceSelect label="Label" placeholder="Choose a label" options={options.labels} {...props} />
)

export const MemberSelect = ({ options, ...props }: FromBoardProps) => (
  <ChoiceSelect label="Member" placeholder="Choose someone" options={options.members} {...props} />
)

const PRIORITY_CHOICES = PRIORITIES.map((id) => ({ id, name: PRIORITY_DISPLAY[id].label }))

export const PrioritySelect = (props: PickProps<Priority>) => (
  <ChoiceSelect label="Priority" options={PRIORITY_CHOICES} {...props} />
)

const NONE = "none"

/** Like the others, with a first choice that stands for null. */
export const OptionalSelect = ({
  label,
  none,
  options,
  value,
  onChange,
}: PickProps<string | null> & {
  label: string
  none: string
  options: { id: string; name: string }[]
}) => (
  <ChoiceSelect
    label={label}
    placeholder="Choose something else"
    options={[{ id: NONE, name: none }, ...options]}
    value={value ?? NONE}
    onChange={(id) => onChange(id === NONE ? null : id)}
  />
)
