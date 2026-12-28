import type { ReactNode } from "react"

/** Two fields that belong together, side by side where there is room. The first is the shorter one. */
export const Pair = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 gap-3 *:min-w-0 sm:grid-cols-[2fr_3fr]">{children}</div>
)
