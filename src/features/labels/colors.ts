export const LABEL_COLORS = [
  "gray",
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "indigo",
  "purple",
  "pink",
] as const

export type LabelColor = (typeof LABEL_COLORS)[number]

type ColorClasses = { badge: string; swatch: string }

// Written out in full because Tailwind only generates classes it can find in the source.
export const LABEL_COLOR_CLASSES: Record<LabelColor, ColorClasses> = {
  gray: { badge: "bg-zinc-200 text-zinc-800 dark:bg-zinc-400/20 dark:text-zinc-200", swatch: "bg-zinc-500" },
  red: { badge: "bg-red-100 text-red-800 dark:bg-red-400/20 dark:text-red-200", swatch: "bg-red-500" },
  orange: { badge: "bg-orange-100 text-orange-800 dark:bg-orange-400/20 dark:text-orange-200", swatch: "bg-orange-500" },
  amber: { badge: "bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200", swatch: "bg-amber-500" },
  green: { badge: "bg-green-100 text-green-800 dark:bg-green-400/20 dark:text-green-200", swatch: "bg-green-500" },
  teal: { badge: "bg-teal-100 text-teal-800 dark:bg-teal-400/20 dark:text-teal-200", swatch: "bg-teal-500" },
  blue: { badge: "bg-blue-100 text-blue-800 dark:bg-blue-400/20 dark:text-blue-200", swatch: "bg-blue-500" },
  indigo: { badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/20 dark:text-indigo-200", swatch: "bg-indigo-500" },
  purple: { badge: "bg-purple-100 text-purple-800 dark:bg-purple-400/20 dark:text-purple-200", swatch: "bg-purple-500" },
  pink: { badge: "bg-pink-100 text-pink-800 dark:bg-pink-400/20 dark:text-pink-200", swatch: "bg-pink-500" },
}
