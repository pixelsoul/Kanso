import { Node, Slice, type ResolvedPos } from "@tiptap/pm/model"
import { toDoc } from "./to-doc"

/** Pasted plain text may be Markdown, such as from an AI or a README. */
export function pasteMarkdown(text: string, { doc }: ResolvedPos) {
  const { content } = Node.fromJSON(doc.type.schema, toDoc(text))
  return Slice.maxOpen(content)
}
