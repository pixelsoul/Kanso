import type { ReactNode } from "react"
import { CollapseButton } from "./collapse-button"
import { HomeLink } from "./home-link"

/** The nav on desktops. `side-nav` is what `nav-collapsed:` styles look for. */
export function SideNav({ children }: { children: ReactNode }) {
  return (
    <aside className="side-nav group/nav hidden w-64 shrink-0 flex-col overflow-hidden border-r bg-lane/40 transition-[width] duration-200 motion-reduce:transition-none lg:flex nav-collapsed:w-[calc(4.25rem+1px)]">
      <SideNavHeader />
      {children}
    </aside>
  )
}

/**
 * Collapsed, the logo and the button share one spot: the logo shows until you point at the nav or
 * reach the button with the keyboard. Touch screens cannot point, so they always get the button.
 */
function SideNavHeader() {
  return (
    <div className="group/header relative flex h-16 shrink-0 items-center justify-between pr-3 pl-6">
      <div className="transition-opacity nav-collapsed:group-hover/nav:opacity-0 nav-collapsed:group-has-[button:focus-visible]/header:opacity-0 nav-collapsed:[@media(hover:none)]:invisible">
        <HomeLink />
      </div>
      <div className="transition-opacity nav-collapsed:absolute nav-collapsed:left-3.5 nav-collapsed:[@media(hover:hover)]:opacity-0 nav-collapsed:group-hover/nav:opacity-100 nav-collapsed:has-[:focus-visible]:opacity-100">
        <CollapseButton />
      </div>
    </div>
  )
}
