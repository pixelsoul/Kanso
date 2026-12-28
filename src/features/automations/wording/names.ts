import type { RuleOptions } from "../rule-options"

const nameOf = (options: { id: string; name: string }[], id: string, otherwise: string) =>
  options.find((option) => option.id === id)?.name ?? otherwise

export const columnName = ({ columns }: RuleOptions, id: string) =>
  nameOf(columns, id, "a deleted column")

export const memberName = ({ members }: RuleOptions, id: string) =>
  nameOf(members, id, "a former member")

export function labelName({ labels }: RuleOptions, id: string) {
  const name = nameOf(labels, id, "")
  return name ? `the label ${name}` : "a deleted label"
}

/** A number is not one yet while someone is typing it. */
export const plural = (count: number, noun: string) =>
  `${Number.isNaN(count) ? "…" : count} ${noun}${count === 1 ? "" : "s"}`

/** Such as "a, b and c". */
export function listOf(parts: string[]) {
  const start = parts.slice(0, -1).join(", ")
  return [start, ...parts.slice(-1)].filter(Boolean).join(" and ")
}

/** In quotes and not too long, or nothing if it is empty. */
export function quote(text: string, max = 60) {
  const line = text.trim().replace(/\s+/g, " ")
  if (!line) return ""
  return ` “${line.length > max ? `${line.slice(0, max).trimEnd()}…` : line}”`
}
