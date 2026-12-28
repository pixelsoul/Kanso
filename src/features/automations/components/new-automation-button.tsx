"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { createAutomation } from "../actions"
import type { RuleOptions } from "../rule-options"
import type { Rule } from "../schemas"
import { RuleDialog } from "./rule-dialog"

const START: Rule = {
  trigger: { type: "created", columnId: null },
  conditions: [],
  actions: [{ type: "priority", priority: "medium" }],
}

type NewAutomationButtonProps = { boardId: string; options: RuleOptions; timeZone: string }

export function NewAutomationButton({ boardId, options, timeZone }: NewAutomationButtonProps) {
  const { run, isPending } = useAction(createAutomation)
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Plus /> New automation
      </Button>
      {isOpen && (
        <RuleDialog
          title="New automation"
          submitLabel="Create automation"
          initialRule={START}
          options={options}
          timeZone={timeZone}
          isPending={isPending}
          onSubmit={(rule) => run({ boardId, ...rule }, { onSuccess: close })}
          onClose={close}
        />
      )}
    </>
  )
}
