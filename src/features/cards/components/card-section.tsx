import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

type CardSectionProps = {
  icon: LucideIcon
  title: string
  /** How much there is, next to the title, such as "2 of 5". */
  count?: ReactNode
  /** A button across from the title. */
  action?: ReactNode
  children: ReactNode
}

/** A titled part of the card dialog. The parent draws the lines between them. */
export function CardSection({ icon: Icon, title, count, action, children }: CardSectionProps) {
  return (
    <section className="grid grid-cols-1 gap-4 py-7 first:pt-0 last:pb-0">
      <div className="flex min-h-7 items-center gap-2.5">
        <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
        <h3 className="text-base font-semibold">{title}</h3>
        {Boolean(count) && (
          <span className="text-sm text-muted-foreground tabular-nums">{count}</span>
        )}
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
    </section>
  )
}
