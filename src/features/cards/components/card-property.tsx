import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

type CardPropertyProps = { icon: LucideIcon; name: string; children: ReactNode }

/** One row of the card's details: what it is on the left, its value on the right. */
export function CardProperty({ icon: Icon, name, children }: CardPropertyProps) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
      <dt className="flex h-10 items-center gap-2 text-muted-foreground">
        <Icon aria-hidden className="size-4 shrink-0" /> {name}
      </dt>
      <dd className="grid min-h-10 content-center gap-2">{children}</dd>
    </div>
  )
}
