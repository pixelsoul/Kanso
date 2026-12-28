import type { ReactNode } from "react"

type CardSectionProps = {
  title: string
  /** A button next to the title. */
  action?: ReactNode
  children: ReactNode
}

/** A titled part of the card dialog. */
export function CardSection({ title, action, children }: CardSectionProps) {
  return (
    <section className="grid grid-cols-1 gap-3">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}
