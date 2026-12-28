type Option = { id: string; name: string }

/** What rules of a board can refer to. */
export type RuleOptions = { columns: Option[]; labels: Option[]; members: Option[] }

export const has = (options: Option[], id: string) => options.some((option) => option.id === id)
