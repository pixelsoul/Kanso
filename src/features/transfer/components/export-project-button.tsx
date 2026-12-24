"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ExportDialog } from "./export-dialog"

export function ExportProjectButton({ projectId, name }: { projectId: string; name: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Download /> Export
      </Button>
      <ExportDialog kind="project" id={projectId} name={name} open={open} onOpenChange={setOpen} />
    </>
  )
}
