type WorkCountProps = { overdue: number; unseen: number }

/** The end of a row: a dot when cards are new, and how many are overdue. Only for the eye. */
export function WorkCount({ overdue, unseen }: WorkCountProps) {
  return (
    <span aria-hidden className="ml-auto flex shrink-0 items-center gap-2 nav-collapsed:hidden">
      {unseen > 0 && <span className="size-2 rounded-full bg-primary" />}
      {overdue > 0 && (
        <span className="min-w-6 rounded-full bg-red-500/10 px-2 py-0.5 text-center text-xs font-medium text-red-700 tabular-nums dark:bg-red-400/10 dark:text-red-300">
          {overdue > 99 ? "99+" : overdue}
        </span>
      )}
    </span>
  )
}
