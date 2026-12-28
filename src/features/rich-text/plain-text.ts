import type { Nodes } from "mdast"
import { parseMarkdown } from "./markdown"

/** The words alone, for places that show no formatting. Every block starts on a new line. */
export const toPlainText = (markdown: string) => textOf(parseMarkdown(markdown)).trim()

/** Only reads the start, as this is done for every card on a board. */
export const toExcerpt = (markdown: string, length = 400) =>
  toPlainText(markdown.slice(0, length)).replace(/\s+/g, " ")

const SEPARATORS: Partial<Record<Nodes["type"], string>> = {
  root: "\n",
  blockquote: "\n",
  list: "\n",
  listItem: "\n",
  table: "\n",
  tableRow: " ",
}

function textOf(node: Nodes): string {
  if (node.type === "break") return "\n"
  if (node.type === "image") return node.alt ?? ""
  if ("value" in node) return node.value
  if (!("children" in node)) return ""
  const separator = SEPARATORS[node.type] ?? ""
  return node.children.map(textOf).filter(Boolean).join(separator)
}
