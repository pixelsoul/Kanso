"use client"

import { toast } from "sonner"
import { NameForm } from "@/components/shared/name-form"
import { useAction } from "@/hooks/use-action"
import { renameUser } from "../actions"

export function RenameUserForm({ name }: { name: string }) {
  const { run, isPending } = useAction(renameUser)
  return (
    <NameForm
      name={name}
      autoComplete="name"
      isPending={isPending}
      onSave={(name) => run({ name }, { onSuccess: () => toast.success("Name changed.") })}
    />
  )
}
