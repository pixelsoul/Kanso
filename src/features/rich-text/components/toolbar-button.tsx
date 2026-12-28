import type { ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ToolbarButtonProps = ComponentProps<typeof Button> & {
  label: string
  icon: LucideIcon
  isActive: boolean
}

export function ToolbarButton({ label, icon: Icon, isActive, ...props }: ToolbarButtonProps) {
  return (
    <Hint text={label}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        aria-pressed={isActive}
        className={cn("text-muted-foreground", isActive && "bg-accent text-foreground")}
        // Clicking would otherwise take the focus, and on phones the keyboard, from the text.
        onMouseDown={(event) => event.preventDefault()}
        {...props}
      >
        <Icon />
      </Button>
    </Hint>
  )
}
