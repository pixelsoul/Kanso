import { useId, type ReactNode } from "react"

type PanelProps = { title: string; description?: string; children: ReactNode }

/** One box on the statistics page. */
export function Panel({ title, description, children }: PanelProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className="grid min-w-0 grid-cols-1 content-start gap-6 rounded-2xl border bg-card p-6"
    >
      <div className="grid gap-1">
        <h2 id={titleId} className="text-lg font-medium">
          {title}
        </h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}
