import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Looks like an empty field. Clicking it should put a real one in its place. */
export function StartWriting({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "min-h-11 w-full cursor-text rounded-lg border border-input px-3 py-2.5 text-left text-sm text-muted-foreground outline-none hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 dark:bg-input/30",
        className,
      )}
      {...props}
    />
  )
}
