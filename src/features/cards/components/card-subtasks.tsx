"use client"

import { X } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { QuickAdd } from "@/components/shared/quick-add"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import type { CardData } from "@/features/boards/queries"
import { useAction } from "@/hooks/use-action"
import { cn } from "@/lib/utils"
import { createSubtask, deleteSubtask, updateSubtask } from "../actions"
import { CardSection } from "./card-section"

type Subtask = CardData["subtasks"][number]

export function CardSubtasks({ cardId, subtasks }: { cardId: string; subtasks: Subtask[] }) {
  const { run } = useAction(createSubtask)
  return (
    <CardSection title="Subtasks">
      <ul className="grid gap-1">
        {subtasks.map((subtask) => (
          <SubtaskItem key={subtask.id} subtask={subtask} />
        ))}
      </ul>
      <QuickAdd
        label="Add subtask"
        placeholder="What needs doing?"
        onAdd={(title) => run({ cardId, title })}
      />
    </CardSection>
  )
}

function SubtaskItem({ subtask }: { subtask: Subtask }) {
  const update = useAction(updateSubtask)
  const remove = useAction(deleteSubtask)
  // While saving, show the state it is changing to.
  const isDone = update.isPending ? !subtask.isDone : subtask.isDone

  return (
    <li className="group flex items-center gap-2">
      <label className="flex min-w-0 flex-1 items-center gap-3 py-1.5">
        <Checkbox
          checked={isDone}
          disabled={update.isPending}
          onCheckedChange={() => update.run({ subtaskId: subtask.id, isDone: !subtask.isDone })}
        />
        <span className={cn("min-w-0 break-words", isDone && "text-muted-foreground line-through")}>
          {subtask.title}
        </span>
      </label>
      <Hint text="Delete">
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`Delete subtask ${subtask.title}`}
          disabled={remove.isPending}
          onClick={() => remove.run({ subtaskId: subtask.id })}
        >
          <X />
        </Button>
      </Hint>
    </li>
  )
}
