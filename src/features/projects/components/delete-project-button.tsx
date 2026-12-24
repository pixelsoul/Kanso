"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { deleteProject } from "../actions"

export function DeleteProjectButton({ projectId, name }: { projectId: string; name: string }) {
  const router = useRouter()
  const [isConfirming, setIsConfirming] = useState(false)
  const { run, isPending } = useAction(deleteProject)

  return (
    <>
      <Button variant="destructive" disabled={isPending} onClick={() => setIsConfirming(true)}>
        <Trash2 /> Delete project
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Delete "${name}"?`}
        description="This permanently deletes its boards, cards and labels."
        onConfirm={() => run({ projectId }, { onSuccess: () => router.replace("/") })}
      />
    </>
  )
}
