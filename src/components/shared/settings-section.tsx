import { useId, type ReactNode } from "react"

type SettingsSectionProps = {
  title: string
  description?: string
  /** Shown across from the title, such as a button to add something. */
  action?: ReactNode
  children?: ReactNode
}

/** One titled group on a settings page. */
export function SettingsSection({ title, description, action, children }: SettingsSectionProps) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="grid grid-cols-1 gap-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id={headingId} className="text-xl font-medium">
            {title}
          </h2>
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
