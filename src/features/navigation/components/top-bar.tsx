import { Suspense, type ReactNode } from "react"
import { UserMenu } from "@/features/auth/components/user-menu"
import { loadCurrentUser } from "@/features/avatars/load-current-user"
import { WorkMenu } from "@/features/cards/components/work-menu"
import { listAssignedCards } from "@/features/cards/queries"
import { SearchIconButton } from "@/features/search/components/search-button"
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
          <UserButtons />
        </Suspense>
      </div>
    </header>
  )
}

async function UserButtons() {
  const user = await loadCurrentUser()
  return (
    <div className="flex items-center gap-2">
      <SearchIconButton />
      <WorkMenu cards={await listAssignedCards(user.id)} />
      <UserMenu user={user} />
    </div>
  )
}
