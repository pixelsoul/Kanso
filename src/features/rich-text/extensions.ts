import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { Placeholder } from "@tiptap/extensions"
import StarterKit from "@tiptap/starter-kit"
import { highlighter } from "./highlighter"
import { MarkdownSource } from "./markdown-source"

/** Doesn't guess the language of code, as finished text doesn't either. */
const colors: typeof highlighter = {
  ...highlighter,
  highlightAuto: (value) => ({ type: "root", children: [{ type: "text", value }] }),
}

/** Everything here needs a counterpart in `to-doc.ts` and `to-markdown.ts`. */
export const extensionsWith = (placeholder: string) => [
  StarterKit.configure({
    codeBlock: false,
    // Markdown has no underline.
    underline: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  CodeBlockLowlight.configure({ lowlight: colors, enableTabIndentation: true, tabSize: 2 }),
  TaskList,
  TaskItem.configure({ nested: true }),
  MarkdownSource,
  Placeholder.configure({ placeholder }),
]
