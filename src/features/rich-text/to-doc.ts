import type { JSONContent } from "@tiptap/core"
import type { List, ListItem, Nodes, PhrasingContent, RootContent } from "mdast"
import { parseMarkdown } from "./markdown"

type Mark = NonNullable<JSONContent["marks"]>[number]

/** Something the editor has no way to show, such as a table. */
class Unsupported extends Error {}

/** Reads Markdown into what the editor works with. */
export function toDoc(markdown: string): JSONContent {
  const blocks = parseMarkdown(markdown).children.map((node) => toBlockOrSource(node, markdown))
  return { type: "doc", content: blocks.length > 0 ? blocks : [{ type: "paragraph" }] }
}

/** What isn't supported can be edited as the Markdown it is, so nothing gets lost. */
function toBlockOrSource(node: RootContent, markdown: string): JSONContent {
  try {
    return toBlock(node)
  } catch (error) {
    if (!(error instanceof Unsupported)) throw error
    const source = markdown.slice(node.position?.start.offset, node.position?.end.offset)
    return { type: "markdownSource", content: textOf(source) }
  }
}

function toBlock(node: Nodes): JSONContent {
  switch (node.type) {
    case "paragraph":
      return { type: "paragraph", content: toInline(node.children) }
    case "heading":
      return {
        type: "heading",
        attrs: { level: node.depth },
        content: toInline(node.children),
      }
    case "code":
      return {
        type: "codeBlock",
        attrs: { language: node.lang ?? null },
        content: textOf(node.value),
      }
    case "blockquote":
      return { type: "blockquote", content: toBlocks(node.children) }
    case "list":
      return toList(node)
    case "thematicBreak":
      return { type: "horizontalRule" }
    default:
      throw new Unsupported(node.type)
  }
}

/** The editor wants at least a paragraph in everything that holds blocks. */
const toBlocks = (nodes: RootContent[]) =>
  nodes.length > 0 ? nodes.map(toBlock) : [{ type: "paragraph" }]

function toList(list: List): JSONContent {
  const tasks = list.children.filter((item) => typeof item.checked === "boolean")
  if (tasks.length === 0) {
    const content = list.children.map((item) => ({ type: "listItem", content: toItem(item) }))
    return list.ordered
      ? { type: "orderedList", attrs: { start: list.start ?? 1 }, content }
      : { type: "bulletList", content }
  }
  if (list.ordered || tasks.length < list.children.length) throw new Unsupported("mixed list")
  const content = tasks.map((item) => ({
    type: "taskItem",
    attrs: { checked: item.checked },
    content: toItem(item),
  }))
  return { type: "taskList", content }
}

/** An item has to start with a paragraph, even when it only holds another list. */
function toItem({ children }: ListItem) {
  const blocks = toBlocks(children)
  return blocks[0].type === "paragraph" ? blocks : [{ type: "paragraph" }, ...blocks]
}

function toInline(nodes: PhrasingContent[], marks: Mark[] = []): JSONContent[] {
  return nodes.flatMap((node): JSONContent[] => {
    switch (node.type) {
      case "text":
        return textOf(node.value, marks)
      case "inlineCode":
        return textOf(node.value, [...marks, { type: "code" }])
      case "break":
        return [{ type: "hardBreak" }]
      case "strong":
        return toInline(node.children, [...marks, { type: "bold" }])
      case "emphasis":
        return toInline(node.children, [...marks, { type: "italic" }])
      case "delete":
        return toInline(node.children, [...marks, { type: "strike" }])
      case "link":
        return toInline(node.children, [...marks, { type: "link", attrs: { href: node.url } }])
      default:
        throw new Unsupported(node.type)
    }
  })
}

/** The editor doesn't allow empty texts. */
const textOf = (text: string, marks?: Mark[]): JSONContent[] =>
  text ? [{ type: "text", text, ...(marks?.length && { marks }) }] : []
