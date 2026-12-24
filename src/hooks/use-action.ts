"use client"

import { useCallback, useTransition } from "react"
import { toast } from "sonner"
import type { ActionResult } from "@/lib/action"

type Callbacks<Result> = { onSuccess?: (data: Result) => void; onError?: () => void }

/** Runs a server action, tracks whether it is pending, and shows a toast when it fails. */
export function useAction<Input, Result>(
  action: (input: Input) => Promise<ActionResult<Result>>,
) {
  const [isPending, startTransition] = useTransition()

  const run = useCallback(
    (input: Input, { onSuccess, onError }: Callbacks<Result> = {}) => {
      const fail = (message: string) => {
        toast.error(message)
        onError?.()
      }
      startTransition(async () => {
        try {
          const result = await action(input)
          if (result.ok) onSuccess?.(result.data)
          else fail(result.error)
        } catch {
          fail("Couldn't reach the server. Please try again.")
        }
      })
    },
    [action],
  )

  return { run, isPending }
}
