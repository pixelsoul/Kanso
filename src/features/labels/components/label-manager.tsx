"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { SettingsSection } from "@/components/shared/settings-section"
import { Button } from "@/components/ui/button"
import type { LabelWithUsage } from "@/features/projects/queries"
import { useAction } from "@/hooks/use-action"
import { createLabel } from "../actions"
import { LabelFormDialog } from "./label-form-dialog"
import { LabelRow } from "./label-row"

type LabelManagerProps = { projectId: string; labels: LabelWithUsage[] }

export function LabelManager({ projectId, labels }: LabelManagerProps) {
  const [isCreating, setIsCreating] = useState(false)
  const { run, isPending } = useAction(createLabel)
  const close = () => setIsCreating(false)

  return (
    <SettingsSection
      title="Labels"
      description="Shared by every board in this project. You can also create them right on a card."
      action={
        <Button variant="outline" onClick={() => setIsCreating(true)}>
          <Plus /> New label
        </Button>
      }
    >
      {labels.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card">
          {labels.map((label) => (
            <LabelRow key={label.id} label={label} />
          ))}
        </ul>
      )}
      {isCreating && (
        <LabelFormDialog
          title="New label"
          submitLabel="Create label"
          isPending={isPending}
          onSubmit={(fields) => run({ projectId, ...fields }, { onSuccess: close })}
          onClose={close}
        />
      )}
    </SettingsSection>
  )
}
