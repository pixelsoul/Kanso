"use client"

import { useState } from "react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { LocalTime } from "@/components/shared/local-time"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { deleteAccessKey } from "../actions"
import type { AccessKey } from "../queries"

export function AccessKeyItem({ accessKey }: { accessKey: AccessKey }) {
  const { id, name, canWrite, lastUsedAt } = accessKey
  const { run, isPending } = useAction(deleteAccessKey)
  const [isAsking, setIsAsking] = useState(false)

  return (
    <li className="flex items-center gap-4 p-5">
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="font-medium break-words">{name}</p>
        <p className="text-sm text-muted-foreground">
          {canWrite ? "Can read and make changes" : "Can only read"}
          <span aria-hidden className="mx-2">
            ·
          </span>
          {lastUsedAt ? (
            <>
              Last used <LocalTime date={lastUsedAt} />
            </>
          ) : (
            "Not used yet"
          )}
        </p>
      </div>
      <Button
        variant="ghost"
        aria-label={`Remove ${name}`}
        disabled={isPending}
        onClick={() => setIsAsking(true)}
      >
        Remove
      </Button>
      <ConfirmDialog
        open={isAsking}
        onOpenChange={setIsAsking}
        title={`Remove ${name}?`}
        description="Its access key stops working right away. What was done with it stays."
        confirmLabel="Remove"
        onConfirm={() => run({ keyId: id })}
      />
    </li>
  )
}
