import type { ReactNode } from "react"

type RadioCardProps = {
  /** Shared by the choices that belong together. */
  name: string
  value: string
  title: string
  defaultChecked?: boolean
  /** Explains the choice. */
  children: ReactNode
}

/** One choice in a form. The whole box can be clicked. */
export function RadioCard({ name, value, title, defaultChecked, children }: RadioCardProps) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        required
        className="mt-1 size-4 shrink-0 accent-primary outline-none"
      />
      <span className="grid min-w-0 content-start gap-1">
        <span className="font-medium">{title}</span>
        <span className="text-sm leading-relaxed text-muted-foreground">{children}</span>
      </span>
    </label>
  )
}
