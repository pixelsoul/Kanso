"use client"

import { UserPlus } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { AvatarUser } from "@/features/avatars/appearance"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { useBoard } from "@/features/boards/components/board-context"
import { COMPACT_TRIGGER } from "./compact-trigger"

const NOBODY = "nobody"

type AssigneeSelectProps = {
  value: string | null
  onChange: (assigneeId: string | null) => void
  /** Small enough to sit in a row with other choices. */
  compact?: boolean
}

export function AssigneeSelect({ value, onChange, compact }: AssigneeSelectProps) {
  const { members } = useBoard()
  const assignee = members.find((member) => member.id === value)

  return (
    <Select
      value={assignee?.id ?? NOBODY}
      onValueChange={(id) => onChange(id === NOBODY ? null : id)}
    >
      <SelectTrigger aria-label="Assignee" className={compact ? COMPACT_TRIGGER : "w-full"}>
        <SelectValue>
          {assignee ? (
            <Member member={assignee} />
          ) : compact ? (
            <>
              <UserPlus aria-hidden className="size-3.5" /> Assign
            </>
          ) : (
            <span className="text-muted-foreground">Nobody</span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value={NOBODY}>Nobody</SelectItem>
        {members.map((member) => (
          <SelectItem key={member.id} value={member.id}>
            <Member member={member} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function Member({ member }: { member: AvatarUser }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <UserAvatar user={member} className="size-5 text-[0.5625rem]" />
      <span className="truncate">{member.name}</span>
    </span>
  )
}
