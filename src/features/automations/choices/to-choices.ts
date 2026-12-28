import type { RuleOptions } from "../rule-options"

/** How a choice is shown in the form, and what the board must have for it. */
export type ChoiceInfo = { name: string; group: string; needs?: "columns" | "labels" }

/** The choices for a menu, in the order they are written in. */
export const toChoices = <T extends string>(
  infos: Record<T, ChoiceInfo>,
  options: RuleOptions,
  isAllowed: (type: T) => boolean = () => true,
) =>
  (Object.entries(infos) as [T, ChoiceInfo][]).map(([id, { name, group, needs }]) => ({
    id,
    name,
    group,
    disabled: !isAllowed(id) || (needs !== undefined && options[needs].length === 0),
  }))
