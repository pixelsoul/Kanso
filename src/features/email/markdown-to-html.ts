import type { List, ListItem, Nodes } from "mdast"
import { parseMarkdown } from "@/features/rich-text/markdown"
import { escape } from "./escape"

const CODE = "font-family:ui-monospace,Consolas,monospace;font-size:14px;background:#f4f4f5"

/** Mail apps ignore style sheets, so every element brings its own style. */
export const markdownToHtml = (markdown: string) => toHtml(parseMarkdown(markdown))

const inside = ({ children }: { children: Nodes[] }) => children.map(toHtml).join("")

function toHtml(node: Nodes): string {
  switch (node.type) {
    case "root":
      return inside(node)
    case "paragraph":
      return `<p style="margin:0;padding:4px 0">${inside(node)}</p>`
    case "heading":
      return `<p style="margin:0;padding:8px 0 4px;font-weight:600">${inside(node)}</p>`
    case "strong":
      return `<strong>${inside(node)}</strong>`
    case "emphasis":
      return `<em>${inside(node)}</em>`
    case "delete":
      return `<s>${inside(node)}</s>`
    case "break":
      return "<br>"
    case "text":
      return escape(node.value)
    case "inlineCode":
      return `<code style="${CODE};padding:1px 4px;border-radius:4px">${escape(node.value)}</code>`
    case "code":
      return `<pre style="${CODE};margin:6px 0;padding:12px;border-radius:8px;white-space:pre-wrap">${escape(node.value)}</pre>`
    case "link":
      return linkTo(node.url, inside(node))
    case "image":
      return linkTo(node.url, escape(node.alt || node.url))
    case "blockquote":
      return `<div style="margin:4px 0;padding-left:12px;border-left:3px solid #e4e4e7;color:#71717a">${inside(node)}</div>`
    case "list":
      return listOf(node)
    case "listItem":
      return `<li>${checkbox(node)}${inside(node)}</li>`
    case "thematicBreak":
      return `<hr style="margin:12px 0;border:0;border-top:1px solid #e4e4e7">`
    case "table":
      return `<table style="margin:6px 0;border-collapse:collapse">${inside(node)}</table>`
    case "tableRow":
      return `<tr>${inside(node)}</tr>`
    case "tableCell":
      return `<td style="padding:4px 10px;border:1px solid #e4e4e7">${inside(node)}</td>`
    default:
      return ""
  }
}

/** Only to websites and mailboxes. Other addresses can't work from an email, or do harm. */
const linkTo = (url: string, label: string) =>
  /^(https?:|mailto:)/i.test(url) ? `<a href="${escape(url)}">${label}</a>` : label

function listOf(list: List) {
  const style = "margin:0;padding:4px 0 4px 24px"
  return list.ordered
    ? `<ol start="${list.start ?? 1}" style="${style}">${inside(list)}</ol>`
    : `<ul style="${style}">${inside(list)}</ul>`
}

const checkbox = ({ checked }: ListItem) =>
  typeof checked === "boolean" ? (checked ? "&#9745; " : "&#9744; ") : ""
