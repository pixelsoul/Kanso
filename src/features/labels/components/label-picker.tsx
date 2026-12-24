"use client"

import { useId, useState, type ReactNode } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useBoard } from "@/features/boards/components/board-context"
import type { LabelData } from "@/features/boards/queries"
import { NewLabelForm, type NewLabelFormProps } from "./new-label-form"

type LabelPickerProps = Pick<NewLabelFormProps, "onCreate" | "isCreating"> & {
  /** Usually a LabelOption. The caller decides what ticking one does. */
  renderOption: (label: LabelData) => ReactNode
}

/** The "+ Label" button and its list, for a card that exists or one still being written. */
export function LabelPicker(props: LabelPickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="xs">
          <Plus /> Label
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <LabelSearch {...props} />
      </PopoverContent>
    </Popover>
  )
}

/** One field both finds labels and names a new one, so creating a label never leaves the card. */
function LabelSearch({ renderOption, onCreate, isCreating }: LabelPickerProps) {
  const { labels } = useBoard()
  const formId = useId()
  const [query, setQuery] = useState("")
  const name = query.trim()
  const matches = labels.filter((label) => label.name.toLowerCase().includes(name.toLowerCase()))
  const isNew = name !== "" && !labels.some((l) => l.name.toLowerCase() === name.toLowerCase())

  return (
    <div className="grid gap-4">
      <Input
        form={formId}
        aria-label="Find or create a label"
        placeholder="Find or create a label"
        maxLength={40}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {matches.length > 0 && (
        <ul className="grid max-h-60 gap-1 overflow-y-auto py-1">
          {matches.map((label) => (
            <li key={label.id}>{renderOption(label)}</li>
          ))}
        </ul>
      )}
      {isNew && (
        <NewLabelForm
          id={formId}
          name={name}
          isCreating={isCreating}
          onCreate={(fields) => onCreate(fields, () => setQuery(""))}
        />
      )}
      {!isNew && matches.length === 0 && (
        <p className="text-muted-foreground">Type a name to create your first label.</p>
      )}
    </div>
  )
}
