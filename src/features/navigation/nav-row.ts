/** The look of every row in the nav. Collapsing hides only the text, so the icons stay in place. */
export const NAV_ROW =
  "flex h-10 w-full min-w-0 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-muted aria-[current=page]:text-foreground [&_svg]:size-5 [&_svg]:shrink-0"

/** The text of a row. Screen readers still get it when the nav is collapsed. */
export const NAV_LABEL = "truncate nav-collapsed:sr-only"

/** Also true for the pages below it, such as a project's settings. */
export const isWithin = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)
