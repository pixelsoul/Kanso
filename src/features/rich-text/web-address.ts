import type { JSONContent } from "@tiptap/core"

const WEB_ADDRESS = /(https?:\/\/[^\s<>]*[^\s<>.,:;!?'"()[\]*_~])/

/**
 * Marks web addresses in plain text as links. Finished text shows them as links anyway, and without
 * this an address with an underscore would be written with a backslash in it.
 */
export const withLinks = (content: JSONContent[]) =>
  content.map(withoutObviousLink).flatMap((node): JSONContent[] => {
    const isPlain = node.type === "text" && !hasOwnMeaning(node)
    if (!isPlain || !node.text) return [node]
    return node.text
      .split(WEB_ADDRESS)
      .map((text, index) => (index % 2 === 1 ? linkTo(node, text) : { ...node, text }))
      .filter(({ text }) => text)
  })

/** Finished text makes links of `www.example.com` and email addresses by itself. */
function withoutObviousLink(node: JSONContent): JSONContent {
  const isObvious = (href: string) =>
    href === `http://${node.text}` || href === `mailto:${node.text}`
  return {
    ...node,
    marks: node.marks?.filter(({ type, attrs }) => type !== "link" || !isObvious(attrs?.href)),
  }
}

const hasOwnMeaning = ({ marks = [] }: JSONContent) =>
  marks.some(({ type }) => type === "link" || type === "code")

const linkTo = (node: JSONContent, text: string): JSONContent => ({
  ...node,
  text,
  marks: [...(node.marks ?? []), { type: "link", attrs: { href: text } }],
})
