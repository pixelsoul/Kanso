"use client"

import { FormDialog } from "@/components/shared/form-dialog"
import { RadioCard } from "@/components/shared/radio-card"
import { exportPath } from "../export-path"
import type { Content, Transfer } from "../format"

type ExportDialogProps = {
  kind: Transfer["kind"]
  id: string
  name: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const TEMPLATE_DESCRIPTION = {
  project:
    "The boards with their columns and labels, without cards. For starting new projects set up the same way.",
  board:
    "The columns and the labels in use, without cards. For starting new boards set up the same way.",
}

export function ExportDialog({ kind, id, name, open, onOpenChange }: ExportDialogProps) {
  function download(data: FormData) {
    // The server answers with a file to save, so the page stays open.
    window.location.assign(exportPath(kind, id, data.get("content") as Content))
    onOpenChange(false)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Export ${kind}`}
      description={`Download "${name}" to import it again, here or on another server.`}
      submitLabel="Export"
      isPending={false}
      onSubmit={download}
    >
      <fieldset className="grid gap-3">
        <legend className="sr-only">What to export</legend>
        <RadioCard name="content" value="full" title="Full copy" defaultChecked>
          The cards with their subtasks and comments, archived ones included, but without attached
          files. For moving it or keeping a copy. It has people&apos;s names, but not their email
          addresses.
        </RadioCard>
        <RadioCard name="content" value="template" title="Template">
          {TEMPLATE_DESCRIPTION[kind]}
        </RadioCard>
      </fieldset>
    </FormDialog>
  )
}
