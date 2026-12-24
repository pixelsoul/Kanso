"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut, MoreHorizontal, ShieldCheck, ShieldOff, UserMinus } from "lucide-react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { AvatarUser } from "@/features/avatars/appearance"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { useAction } from "@/hooks/use-action"
import { removeMember, setMemberRole } from "../actions"
import type { Member } from "../queries"

export type MemberRowData = AvatarUser & Pick<Member, "role"> & { email?: string }

type MemberRowProps = {
  projectId: string
  member: MemberRowData
  isSelf: boolean
  /** Whether the person looking at the list is an admin. */
  canManage: boolean
}

export function MemberRow({ projectId, member, isSelf, canManage }: MemberRowProps) {
  const router = useRouter()
  const [isConfirming, setIsConfirming] = useState(false)
  const setRole = useAction(setMemberRole)
  const remove = useAction(removeMember)
  const isAdmin = member.role === "admin"
  const target = { projectId, memberId: member.id }

  return (
    <li className="flex items-center gap-4 px-5 py-3.5">
      <UserAvatar user={member} />
      <div className="min-w-0">
        <p className="truncate font-medium">
          {member.name}
          {isSelf && <span className="font-normal text-muted-foreground"> (you)</span>}
        </p>
        {member.email && <p className="truncate text-sm text-muted-foreground">{member.email}</p>}
      </div>
      <span className="ml-auto text-sm text-muted-foreground">{isAdmin ? "Admin" : "Member"}</span>
      {canManage || isSelf ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Manage ${member.name}`}
              disabled={setRole.isPending || remove.isPending}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {canManage && (
              <DropdownMenuItem
                onSelect={() => setRole.run({ ...target, role: isAdmin ? "member" : "admin" })}
              >
                {isAdmin ? <ShieldOff /> : <ShieldCheck />}
                {isAdmin ? "Remove as admin" : "Make admin"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem variant="destructive" onSelect={() => setIsConfirming(true)}>
              {isSelf ? <LogOut /> : <UserMinus />}
              {isSelf ? "Leave project" : "Remove from project"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        // Keeps the roles lined up with the rows that have a menu.
        <span className="size-8" />
      )}
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={isSelf ? "Leave this project?" : `Remove ${member.name}?`}
        description={
          isSelf
            ? "You need a new invite to come back. Your cards and comments stay, but cards assigned to you are unassigned."
            : "Their cards and comments stay, but cards assigned to them are unassigned. The current invite link stops working."
        }
        confirmLabel={isSelf ? "Leave" : "Remove"}
        onConfirm={() => remove.run(target, { onSuccess: () => isSelf && router.replace("/") })}
      />
    </li>
  )
}
