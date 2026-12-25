"use client"

import Link from "next/link"
import { LogOut, UserPen, Users } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { AvatarUser } from "@/features/avatars/appearance"
import { UserAvatar } from "@/features/avatars/components/user-avatar"
import { authClient } from "@/lib/auth-client"

type UserMenuProps = { user: AvatarUser & { email: string }; isServerAdmin: boolean }

export function UserMenu({ user, isServerAdmin }: UserMenuProps) {
  async function signOut() {
    const { error } = await authClient.signOut()
    // A full page load, so nothing from this account stays in memory for the next one.
    if (error) toast.error("Couldn't sign out. Please try again.")
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign("/sign-in")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label={`Account: ${user.name}`}
          title={user.name}
        >
          <UserAvatar user={user} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center gap-3 font-normal">
          <UserAvatar user={user} className="size-10 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
            <p className="truncate">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">
            <UserPen /> Your account
          </Link>
        </DropdownMenuItem>
        {isServerAdmin && (
          <DropdownMenuItem asChild>
            <Link href="/people">
              <Users /> People
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={signOut}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
