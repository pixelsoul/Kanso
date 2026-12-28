import type { Root } from "mdast"
import remarkBreaks from "remark-breaks"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import { unified, type PluggableList, type Processor } from "unified"

/**
 * Markdown rules that surprise people who just type. Without them `<div>` is plain text, so no HTML
 * ever runs, an indented line is not code, and a line of dashes doesn't make the text above it a heading.
 */
const SURPRISING_RULES = ["htmlFlow", "htmlText", "codeIndented", "setextUnderline", "definition"]

/** These would take a backslash as part of the address. Links are still made of them, but afterwards. */
const HASTY_LINKS = ["wwwAutolink", "emailAutolink"]

function withoutSurprises(this: Processor) {
  const data = this.data()
  data.micromarkExtensions = [
    ...(data.micromarkExtensions ?? []),
    { disable: { null: [...SURPRISING_RULES, ...HASTY_LINKS] } },
  ]
}

/** Everything that reads Markdown uses these, so the editor and the finished text always agree. */
export const REMARK_PLUGINS: PluggableList = [remarkGfm, remarkBreaks, withoutSurprises]

const parser = unified().use(remarkParse).use(REMARK_PLUGINS).freeze()

export const parseMarkdown = (markdown: string): Root =>
  parser.runSync(parser.parse(markdown)) as Root
