"use client"

import { useState } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useAction } from "@/hooks/use-action"
import { deleteAutomation, switchAutomation, updateAutomation } from "../actions"
import { describeRule, isBroken } from "../describe"
import type { Automation } from "../queries"
import type { RuleOptions } from "../rule-options"
import { RuleDialog } from "./rule-dialog"

type AutomationItemProps = { automation: Automation; options: RuleOptions; timeZone: string }

export function AutomationItem({ automation, options, timeZone }: AutomationItemProps) {
  const { id: automationId, isOn } = automation
  const toggle = useAction(switchAutomation)
  const update = useAction(updateAutomation)
  const remove = useAction(deleteAutomation)
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null)
  const close = () => setDialog(null)
  const sentence = describeRule(automation, options)

  return (
    <li className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="grid min-w-0 flex-1 gap-1">
        <p className={isOn ? "break-words" : "break-words text-muted-foreground"}>{sentence}</p>
        {isBroken(automation, options) && (
          <p className="text-sm text-destructive">
            Something this rule uses is gone. Edit it to choose something else.
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Switch
          aria-label={sentence}
          className="mr-2"
          // While saving, show the state it is changing to.
          checked={toggle.isPending ? !isOn : isOn}
          disabled={toggle.isPending}
          onCheckedChange={(checked) => toggle.run({ automationId, isOn: checked })}
        />
        <Hint text="Edit">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Edit automation"
            onClick={() => setDialog("edit")}
          >
            <Pencil />
          </Button>
        </Hint>
        <Hint text="Delete">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete automation"
            disabled={remove.isPending}
            onClick={() => setDialog("delete")}
          >
            <Trash2 />
          </Button>
        </Hint>
      </div>
      {dialog === "edit" && (
        <RuleDialog
          title="Edit automation"
          submitLabel="Save"
          initialRule={automation}
          options={options}
          timeZone={timeZone}
          isPending={update.isPending}
          onSubmit={(rule) => update.run({ automationId, ...rule }, { onSuccess: close })}
          onClose={close}
        />
      )}
      <ConfirmDialog
        open={dialog === "delete"}
        onOpenChange={close}
        title="Delete this automation?"
        description="Cards it already changed stay as they are."
        onConfirm={() => remove.run({ automationId })}
      />
    </li>
  )
}
