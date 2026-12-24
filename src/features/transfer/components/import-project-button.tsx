"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAction } from "@/hooks/use-action"
import { importProject } from "../actions"
import { ImportButton } from "./import-button"

export function ImportProjectButton() {
  const router = useRouter()
  const { run, isPending } = useAction(importProject)

  function submit(file: File) {
    run({ file }, {
      onSuccess: ({ id }) => {
        toast.success("Project imported.")
        router.push(`/projects/${id}`)
      },
    })
  }

  return <ImportButton label="Import project" isPending={isPending} onImport={submit} />
}
