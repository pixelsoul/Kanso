"use client"

import ReactMarkdown, { type Components } from "react-markdown"
import { cn } from "@/lib/utils"
import { REMARK_PLUGINS } from "../markdown"
import { CodeBlock } from "./code-block"

const COMPONENTS: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  ),
  // A picture from elsewhere would tell its server who reads this and when, so it is just a link.
  img: ({ src, alt }) => (
    <a href={String(src)} target="_blank" rel="noopener noreferrer nofollow">
      {alt || String(src)}
    </a>
  ),
  pre: ({ node }) => {
    const [code] = node?.children ?? []
    if (code?.type !== "element") return null
    const [text] = code.children
    const [, language] = /language-(\S+)/.exec(String(code.properties.className)) ?? []
    const value = text?.type === "text" ? text.value.replace(/\n$/, "") : ""
    return <CodeBlock code={value} language={language} />
  },
}

type MarkdownProps = { text: string; className?: string }

/** Text with formatting. HTML in it is shown as text, never run. */
export function Markdown({ text, className }: MarkdownProps) {
  return (
    <div className={cn("rich-text", className)}>
      <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={COMPONENTS}>
        {text}
      </ReactMarkdown>
    </div>
  )
}
