import type { LabelColor } from "@/features/labels/colors"

/** Green is left out because it suggests that the cards are done. */
const COLUMN_COLORS: LabelColor[] = [
  "blue",
  "amber",
  "purple",
  "pink",
  "teal",
  "orange",
  "indigo",
  "red",
]

/** The first color no other column has, so new columns are easy to tell apart. */
export function nextColumnColor(used: LabelColor[]): LabelColor {
  const unused = COLUMN_COLORS.find((color) => !used.includes(color))
  return unused ?? COLUMN_COLORS[used.length % COLUMN_COLORS.length]
}
