import { CalendarDays, House, Settings, Users } from "lucide-react"
import { UserMenu } from "@/features/auth/components/user-menu"
import { loadCurrentUser } from "@/features/avatars/load-current-user"
import { WorkMenu } from "@/features/cards/components/work-menu"
import { listAssignedCards } from "@/features/cards/queries"
import { isServerAdmin } from "@/features/projects/access"
import { listNavProjects } from "@/features/projects/queries"
import { SearchRowButton } from "@/features/search/components/search-button"
import { ThemePicker } from "@/features/theme/components/theme-picker"
import { NAV_LABEL } from "../nav-row"
import { NavLink } from "./nav-link"
import { NavProject } from "./nav-project"

/** Everything in the nav, for both the sidebar on desktops and the drawer on phones. */
export async function NavContent() {
  const user = await loadCurrentUser()
  const [projects, isAdmin, assignedCards] = await Promise.all([
    listNavProjects(user.id),
    isServerAdmin(user.id),
    listAssignedCards(user.id),
  ])

  return (
    <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col">
      <div className="relative grid min-h-0 flex-1 grid-cols-1 content-start gap-1 overflow-y-auto p-3">
        {/* Not in the drawer, like "Your work" below: phones have both in the top bar. */}
        <div className="mb-3 hidden lg:block">
          <SearchRowButton />
        </div>
        <NavLink href="/" icon={<House />} label="Home" />
        <NavLink href="/calendar" icon={<CalendarDays />} label="Calendar" />
        <div className="hidden lg:block">
          <WorkMenu cards={assignedCards} variant="row" />
        </div>
        {projects.length > 0 && (
          <>
            {/* Collapsed, a line of the same height takes the place of the text. */}
            <h2 className="mt-5 mb-1 flex h-4 items-center px-3 text-xs font-medium text-muted-foreground nav-collapsed:px-0 nav-collapsed:before:h-px nav-collapsed:before:flex-1 nav-collapsed:before:bg-border">
              <span className={NAV_LABEL}>Projects</span>
            </h2>
            <ul className="grid grid-cols-1 gap-1">
              {projects.map((project) => (
                <NavProject key={project.id} project={project} />
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="grid grid-cols-1 gap-1 border-t p-3">
        {isAdmin && (
          <>
            <NavLink href="/people" icon={<Users />} label="People" />
            <NavLink href="/server-settings" icon={<Settings />} label="Server settings" />
          </>
        )}
        <ThemePicker />
        <UserMenu user={user} variant="row" />
      </div>
    </nav>
  )
}
