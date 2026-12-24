"use client"

import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { joinProject } from "../actions"

export function JoinButton({ token }: { token: string }) {
  const { run, isPending } = useAction(joinProject)
  return (
    <Button
      disabled={isPending}
      onClick={() =>
        run({ token }, {
          // A full page load, like after signing in, so the app starts fresh with the new project.
          onSuccess: ({ projectId }) => window.location.replace(`/projects/${projectId}`),
        })
      }
    >
      Join project
    </Button>
  )
}
