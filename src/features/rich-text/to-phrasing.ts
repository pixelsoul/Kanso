import type { JSONContent } from "@tiptap/core"
import type { Paragraph, PhrasingContent } from "mdast"
import { withLinks } from "./web-address"

const markOf = (node: JSONContent, type: string) => node.marks?.find((mark) => mark.type === type)

/** From the outside in. */
const MARKS: {
  type: string
  wrap: (children: PhrasingContent[], href: string) => PhrasingContent
}[] = [
  { type: "link", wrap: (children, url) => ({ type: "link", url, children }) as PhrasingContent },
  { type: "bold", wrap: (children) => ({ type: "strong", children }) },
  { type: "italic", wrap: (children) => ({ type: "emphasis", children }) },
  { type: "strike", wrap: (children) => ({ type: "delete", children }) },
]

/** An empty line ends a paragraph in Markdown, so two line breaks in a row do too. */
export function toParagraphs(content: JSONContent[] = []): Paragraph[] {
  const parts: JSONContent[][] = [[]]
  content.forEach((node, index) => {
    const isEmptyLine = node.type === "hardBreak" && content[index - 1]?.type === "hardBreak"
    if (isEmptyLine) parts.push([])
    else parts.at(-1)!.push(node)
  })
  return parts
    .map((part): Paragraph => ({ type: "paragraph", children: toPhrasing(part) }))
    .filter(({ children }) => children.length > 0)
}

/** A heading is a single line. */
export const toHeadingText = (content: JSONContent[] = []) =>
  toPhrasing(
    content.map((node) => (node.type === "hardBreak" ? { type: "text", text: " " } : node)),
  )

const toPhrasing = (content: JSONContent[]) => trimLines(nest(withLinks(content), 0))

/** Puts neighbors with the same mark together in one node, one kind of mark after the other. */
function nest(nodes: JSONContent[], level: number): PhrasingContent[] {
  if (level === MARKS.length) return nodes.map(toLeaf)
  const { type, wrap } = MARKS[level]
  const hrefOf = (node: JSONContent): string | undefined => {
    const mark = markOf(node, type)
    return mark && (mark.attrs?.href ?? "")
  }

  const groups: { href: string | undefined; nodes: JSONContent[] }[] = []
  for (const node of nodes) {
    const last = groups.at(-1)
    const href = hrefOf(node)
    if (last && last.href === href) last.nodes.push(node)
    else groups.push({ href, nodes: [node] })
  }
  return groups.flatMap(({ href, nodes }) => {
    const children = nest(nodes, level + 1)
    return href === undefined ? children : wrapTrimmed(children, (inner) => wrap(inner, href))
  })
}

function toLeaf(node: JSONContent): PhrasingContent {
  if (node.type === "hardBreak") return { type: "break" }
  const value = node.text ?? ""
  return markOf(node, "code") ? { type: "inlineCode", value } : { type: "text", value }
}

const isSpace = (node: PhrasingContent | undefined) =>
  node?.type === "break" || (node?.type === "text" && !node.value.trim())

/** Markdown doesn't see `**bold **` as bold, so spaces at the ends go outside. */
function wrapTrimmed(
  nodes: PhrasingContent[],
  wrap: (children: PhrasingContent[]) => PhrasingContent,
) {
  const split = nodes.flatMap((node): PhrasingContent[] => {
    if (node.type !== "text") return [node]
    const [, start, middle, end] = /^(\s*)([\s\S]*?)(\s*)$/.exec(node.value)!
    return [start, middle, end].filter(Boolean).map((value) => ({ type: "text", value }))
  })
  const first = split.findIndex((node) => !isSpace(node))
  if (first < 0) return split
  const end = split.findLastIndex((node) => !isSpace(node)) + 1
  return [...split.slice(0, first), wrap(split.slice(first, end)), ...split.slice(end)]
}

/** Spaces at the start or end of a line mean nothing, but would be written as `&#x20;`. */
function trimLines(nodes: PhrasingContent[]) {
  const lines: PhrasingContent[][] = [[]]
  for (const node of joinTexts(nodes)) {
    if (node.type === "break") lines.push([])
    else lines.at(-1)!.push(node)
  }
  return lines
    .map(trimLine)
    .filter((line) => line.length > 0)
    .flatMap((line, index) => (index > 0 ? [{ type: "break" } as const, ...line] : line))
}

function trimLine(line: PhrasingContent[]) {
  const trimmed = line.map((node, index): PhrasingContent => {
    if (node.type !== "text") return node
    let { value } = node
    if (index === 0) value = value.trimStart()
    if (index === line.length - 1) value = value.trimEnd()
    return { type: "text", value }
  })
  return trimmed.filter((node) => node.type !== "text" || node.value)
}

function joinTexts(nodes: PhrasingContent[]) {
  return nodes.reduce<PhrasingContent[]>((joined, node) => {
    const last = joined.at(-1)
    if (last?.type !== "text" || node.type !== "text") return [...joined, node]
    return [...joined.slice(0, -1), { type: "text", value: last.value + node.value }]
  }, [])
}
