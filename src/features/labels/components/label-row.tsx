"use client"

import { useState } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import type { LabelWithUsage } from "@/features/projects/queries"
import { useAction } from "@/hooks/use-action"
import { deleteLabel, updateLabel } from "../actions"
import { LabelBadge } from "./label-badge"
import { LabelFormDialog } from "./label-form-dialog"

export function LabelRow({ label }: { label: LabelWithUsage }) {
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null)
  const update = useAction(updateLabel)
  const remove = useAction(deleteLabel)
  const close = () => setDialog(null)
  const usage = label.cardCount === 1 ? "1 card" : `${label.cardCount} cards`

  return (
    <li className="flex items-center gap-3 px-5 py-3">
      <LabelBadge label={label} />
      <span className="ml-auto text-sm text-muted-foreground">{usage}</span>
      <Hint text="Edit">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Edit label ${label.name}`}
          onClick={() => setDialog("edit")}
        >
          <Pencil />
        </Button>
      </Hint>
      <Hint text="Delete">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete label ${label.name}`}
          onClick={() => setDialog("delete")}
        >
          <Trash2 />
        </Button>
      </Hint>
      {dialog === "edit" && (
        <LabelFormDialog
          title="Edit label"
          submitLabel="Save"
          initial={{ name: label.name, color: label.color }}
          isPending={update.isPending}
          onSubmit={(fields) => update.run({ labelId: label.id, ...fields }, { onSuccess: close })}
          onClose={close}
        />
      )}
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={close}
        title={`Delete "${label.name}"?`}
        description={`It will be removed from ${usage}. The cards themselves stay.`}
        onConfirm={() => remove.run({ labelId: label.id })}
      />
    </li>
  )
}
