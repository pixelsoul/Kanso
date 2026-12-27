import { Suspense, type ReactNode } from "react"
import { UserMenu } from "@/features/auth/components/user-menu"
import { loadCurrentUser } from "@/features/avatars/load-current-user"
import { HomeLink } from "./home-link"
import { NavDrawer } from "./nav-drawer"

/** Phones and tablets have this instead of the sidebar. */
export function TopBar({ children }: { children: ReactNode }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b px-page lg:hidden">
      <NavDrawer>{children}</NavDrawer>
      <HomeLink />
      <div className="ml-auto">
        <Suspense fallback={<div className="size-10" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  )
}

async function CurrentUserMenu() {
  return <UserMenu user={await loadCurrentUser()} />
}
