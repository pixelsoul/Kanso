"use client"

import { toast } from "sonner"
import { NameForm } from "@/components/shared/name-form"
import { useAction } from "@/hooks/use-action"
import { renameProject } from "../actions"

export function RenameProjectForm({ projectId, name }: { projectId: string; name: string }) {
  const { run, isPending } = useAction(renameProject)
  return (
    <NameForm
      name={name}
      isPending={isPending}
      onSave={(name) =>
        run({ projectId, name }, { onSuccess: () => toast.success("Project renamed.") })
      }
    />
  )
}
