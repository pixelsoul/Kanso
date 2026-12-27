"use client"

import Link from "next/link"
import { LogOut, UserPen } from "lucide-react"
import { toast } from "sonner"
import { Hint } from "@/components/shared/hint"
import { buttonVariants } from "@/components/ui/button"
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
import { NAV_LABEL, NAV_ROW } from "@/features/navigation/nav-row"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const ICON_BUTTON = { variant: "ghost", size: "icon", className: "rounded-full" } as const

type UserMenuProps = {
  user: AvatarUser & { email: string }
  /** `row` is for the nav, where there is room for the name. */
  variant?: "icon" | "row"
}

export function UserMenu({ user, variant = "icon" }: UserMenuProps) {
  async function signOut() {
    const { error } = await authClient.signOut()
    // A full page load, so nothing from this account stays in memory for the next one.
    if (error) toast.error("Couldn't sign out. Please try again.")
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign("/sign-in")
  }

  return (
    <DropdownMenu>
      <Hint
        text={user.name}
        side={variant === "row" ? "right" : "bottom"}
        onlyIfCut={variant === "row"}
      >
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Account: ${user.name}`}
            className={variant === "row" ? cn(NAV_ROW, "h-12") : buttonVariants(ICON_BUTTON)}
          >
            <span className={cn("shrink-0", variant === "row" && "-ml-1.5")}>
              <UserAvatar user={user} />
            </span>
            {variant === "row" && <span className={NAV_LABEL}>{user.name}</span>}
          </button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align={variant === "row" ? "start" : "end"} className="w-64">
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
        <DropdownMenuItem onSelect={signOut}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
