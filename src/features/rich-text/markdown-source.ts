import { Node } from "@tiptap/core"

/** Markdown the editor has no better way to show, such as a table. Its source can be edited. */
export const MarkdownSource = Node.create({
  name: "markdownSource",
  group: "block",
  content: "text*",
  marks: "",
  code: true,
  defining: true,
  parseHTML: () => [
    { tag: "pre[data-markdown-source]", preserveWhitespace: "full", priority: 100 },
  ],
  renderHTML: () => ["pre", { "data-markdown-source": "" }, ["code", 0]],
})
