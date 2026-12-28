import type { JSONContent } from "@tiptap/core"
import type { BlockContent, List, ListItem, Root } from "mdast"
import { gfmStrikethroughToMarkdown } from "mdast-util-gfm-strikethrough"
import { gfmTableToMarkdown } from "mdast-util-gfm-table"
import { gfmTaskListItemToMarkdown } from "mdast-util-gfm-task-list-item"
import { toMarkdown as writeMarkdown } from "mdast-util-to-markdown"
import { toHeadingText, toParagraphs } from "./to-phrasing"

/** Writes what is in the editor as Markdown. The opposite of `toDoc`. */
export function toMarkdown(doc: JSONContent): string {
  const root: Root = { type: "root", children: toBlocks(doc.content) }
  return writeMarkdown(root, {
    bullet: "-",
    rule: "-",
    fences: true,
    listItemIndent: "one",
    // A line break is just that here, without a backslash in front.
    handlers: { break: () => "\n" },
    extensions: [gfmStrikethroughToMarkdown(), gfmTableToMarkdown(), gfmTaskListItemToMarkdown()],
  }).trimEnd()
}

const plainText = (node: JSONContent) => (node.content ?? []).map(({ text }) => text).join("")

const toBlocks = (nodes: JSONContent[] = []) => joinLists(nodes.flatMap(toBlock))

function toBlock(node: JSONContent): BlockContent[] {
  switch (node.type) {
    case "paragraph":
      return toParagraphs(node.content)
    case "heading": {
      const children = toHeadingText(node.content)
      return children.length > 0 ? [{ type: "heading", depth: node.attrs?.level, children }] : []
    }
    case "codeBlock":
      return [{ type: "code", lang: node.attrs?.language, value: plainText(node) }]
    case "blockquote": {
      const children = toBlocks(node.content)
      return children.length > 0 ? [{ type: "blockquote", children }] : []
    }
    case "bulletList":
      return toList(node, { ordered: false })
    case "orderedList":
      return toList(node, { ordered: true, start: node.attrs?.start ?? 1 })
    case "taskList":
      return toList(node, { ordered: false })
    case "horizontalRule":
      return [{ type: "thematicBreak" }]
    case "markdownSource": {
      // Written as it is, which is what this type of node is for.
      const value = plainText(node).trim()
      return value ? [{ type: "html", value }] : []
    }
    default:
      throw new Error(`No Markdown for ${node.type}`)
  }
}

function toList(node: JSONContent, kind: Pick<List, "ordered" | "start">): List[] {
  const children = (node.content ?? []).map(toItem).filter((item) => item !== null)
  return children.length > 0 ? [{ type: "list", ...kind, spread: false, children }] : []
}

function toItem(item: JSONContent): ListItem | null {
  const children = toBlocks(item.content)
  const isTask = item.type === "taskItem"
  // A checkbox needs text behind it to be one.
  if (isTask && children[0]?.type !== "paragraph") return null
  return {
    type: "listItem",
    checked: isTask ? Boolean(item.attrs?.checked) : null,
    // Without empty lines in between, text after a quote would become part of the quote.
    spread: children.slice(1).some(({ type }) => type !== "list"),
    children,
  }
}

const isSameKind = (left: List, right: List) =>
  left.ordered === right.ordered &&
  (typeof left.children[0].checked === "boolean") ===
    (typeof right.children[0].checked === "boolean")

/** Two lists in a row can't be told from one in Markdown. */
function joinLists(blocks: BlockContent[]) {
  return blocks.reduce<BlockContent[]>((joined, block) => {
    const last = joined.at(-1)
    if (last?.type !== "list" || block.type !== "list" || !isSameKind(last, block)) {
      return [...joined, block]
    }
    return [...joined.slice(0, -1), { ...last, children: [...last.children, ...block.children] }]
  }, [])
}
