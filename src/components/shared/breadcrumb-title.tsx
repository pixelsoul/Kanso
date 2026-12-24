import Link from "next/link"

type BreadcrumbTitleProps = { parent: { href: string; name: string }; title: string }

/** The page's heading, with a link to the page above it. */
export function BreadcrumbTitle({ parent, title }: BreadcrumbTitleProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Link
        href={parent.href}
        className="truncate text-muted-foreground hover:text-foreground hover:underline"
      >
        {parent.name}
      </Link>
      <span aria-hidden className="text-muted-foreground">
        /
      </span>
      <h1 className="truncate text-2xl font-semibold">{title}</h1>
    </div>
  )
}
