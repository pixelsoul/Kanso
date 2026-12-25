import Link from "next/link"
import { Suspense } from "react"
import { CalendarDays, SquareKanban } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserMenu } from "@/features/auth/components/user-menu"
import { loadCurrentUser } from "@/features/avatars/load-current-user"
import { isServerAdmin } from "@/features/projects/access"
import { ThemePicker } from "@/features/theme/components/theme-picker"
import { APP_NAME } from "@/lib/app"

export function AppHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-page">
      <Link href="/" className="flex items-center gap-2.5 font-semibold">
        <SquareKanban className="size-5" /> {APP_NAME}
      </Link>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/calendar" aria-label="Calendar" title="Calendar">
            <CalendarDays className="size-5" />
          </Link>
        </Button>
        <ThemePicker />
        <Suspense fallback={<div className="size-10" />}>
          <CurrentUserMenu />
        </Suspense>
      </div>
    </header>
  )
}

async function CurrentUserMenu() {
  const user = await loadCurrentUser()
  return <UserMenu user={user} isServerAdmin={await isServerAdmin(user.id)} />
}
