import type { Content } from "../format"

type ContentOptionProps = {
  value: Content
  title: string
  description: string
  defaultChecked?: boolean
}

/** One choice in the export dialog. The whole box can be clicked. */
export function ContentOption({ value, title, description, defaultChecked }: ContentOptionProps) {
  return (
    <label className="flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50 has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
      <input
        type="radio"
        name="content"
        value={value}
        defaultChecked={defaultChecked}
        className="mt-1 size-4 shrink-0 accent-primary outline-none"
      />
      <span className="grid gap-1">
        <span className="font-medium">{title}</span>
        <span className="text-sm leading-relaxed text-muted-foreground">{description}</span>
      </span>
    </label>
  )
}
