"use client"

import type { ReactNode } from "react"
import { CopyField } from "@/components/shared/copy-field"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { APP_NAME } from "@/lib/app"

export type NewKey = { key: string; url: string }

type NewKeyDialogProps = { newKey: NewKey | null; onClose: () => void }

/** Shows a key once, right after it was made. */
export function NewKeyDialog({ newKey, onClose }: NewKeyDialogProps) {
  return (
    <Dialog open={newKey !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {/* A click beside it would lose the key for good. */}
      <DialogContent onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Your access key</DialogTitle>
          <DialogDescription>
            Copy what you need now, as it isn&apos;t shown again. Keep it to yourself: whoever has
            it can act as you.
          </DialogDescription>
        </DialogHeader>
        {newKey && <SetupSteps newKey={newKey} />}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SetupSteps({ newKey: { key, url } }: { newKey: NewKey }) {
  const command = `claude mcp add --scope user --transport http ${APP_NAME.toLowerCase()} ${url} --header "Authorization: Bearer ${key}"`
  return (
    <div className="grid min-w-0 gap-6">
      <Step title="Claude Code" text="Run this command in a terminal.">
        <CopyField label="Command for Claude Code" kind="Command" value={command} />
      </Step>
      <Step
        title="Other apps"
        text="Add a remote MCP server with this address, and the key as its bearer token."
      >
        <CopyField label="Address" kind="Address" value={url} />
        <CopyField label="Access key" kind="Key" value={key} />
      </Step>
    </div>
  )
}

type StepProps = { title: string; text: string; children: ReactNode }

function Step({ title, text, children }: StepProps) {
  return (
    <section className="grid min-w-0 gap-3">
      <div>
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{text}</p>
      </div>
      {children}
    </section>
  )
}
