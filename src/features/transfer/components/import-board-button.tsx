"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAction } from "@/hooks/use-action"
import { importBoard } from "../actions"
import { ImportButton } from "./import-button"

export function ImportBoardButton({ projectId }: { projectId: string }) {
  const router = useRouter()
  const { run, isPending } = useAction(importBoard)

  function submit(file: File) {
    run({ projectId, file }, {
      onSuccess: ({ id }) => {
        toast.success("Board imported.")
        router.push(`/boards/${id}`)
      },
    })
  }

  return <ImportButton label="Import board" isPending={isPending} onImport={submit} />
}
