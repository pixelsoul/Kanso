"use client"

import { Zap } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { createAutomation } from "@/features/automations/actions"
import { automationsPath } from "@/features/automations/automations-path"
import { useAction } from "@/hooks/use-action"
import { ARCHIVE_AFTER_DAYS, ARCHIVE_RULE } from "../archive-rule"

/** `rules` are the board's automations that archive finished cards, as sentences. */
export function ArchiveRulePanel({ boardId, rules }: { boardId: string; rules: string[] }) {
  const { run, isPending } = useAction(createAutomation)
  const hasRule = rules.length > 0
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:gap-6">
      <Zap aria-hidden className="hidden size-5 shrink-0 text-muted-foreground sm:block" />
      <div className="grid min-w-0 flex-1 gap-1">
        {hasRule ? (
          rules.map((rule) => <p key={rule}>{rule}</p>)
        ) : (
          <>
            <p>Finished cards can go here by themselves</p>
            <p className="text-sm text-muted-foreground">
              {ARCHIVE_AFTER_DAYS} days after they were finished. Cards finished longer ago go
              within a minute.
            </p>
          </>
        )}
      </div>
      {hasRule ? (
        <Button variant="outline" asChild>
          <Link href={automationsPath(boardId)}>Change</Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => run({ boardId, ...ARCHIVE_RULE })}
        >
          Turn on
        </Button>
      )}
    </div>
  )
}
