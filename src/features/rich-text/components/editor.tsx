"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import { extensionsWith } from "../extensions"
import { pasteMarkdown } from "../paste-markdown"
import { toDoc } from "../to-doc"
import { toMarkdown } from "../to-markdown"
import { Toolbar } from "./toolbar"

export type EditorProps = {
  label: string
  placeholder?: string
  /** Markdown to start with. To start over, give the field another `key`. */
  defaultValue?: string
  isDisabled?: boolean
  onChange: (markdown: string) => void
  /** On Ctrl+Enter or Cmd+Enter. */
  onSubmit?: () => void
}

/** Use `RichTextField`, which loads this only when needed. */
export default function Editor({
  label,
  placeholder = "",
  defaultValue = "",
  isDisabled = false,
  onChange,
  onSubmit,
}: EditorProps) {
  const [initial] = useState(() => ({
    extensions: extensionsWith(placeholder),
    content: toDoc(defaultValue),
  }))
  const editor = useEditor({
    ...initial,
    // Off by default for pages made on the server, but this only ever loads in the browser.
    immediatelyRender: true,
    autofocus: "end",
    editable: !isDisabled,
    onUpdate: ({ editor }) => onChange(toMarkdown(editor.getJSON())),
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class: "rich-text min-h-24 px-4 py-3 text-base md:text-sm",
      },
      clipboardTextParser: pasteMarkdown,
    },
  })

  const frame = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // In braces, because new browsers return a promise, which React would take for a cleanup.
    frame.current?.scrollIntoView({ block: "nearest" })
  }, [])

  /** Before the editor gets the key, as it would start a new line. */
  function submitOnModifiedEnter(event: KeyboardEvent) {
    if (!onSubmit || event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    event.stopPropagation()
    onSubmit()
  }

  return (
    <div
      ref={frame}
      data-handles-escape
      // The margin is for the buttons below, which should come into view too.
      className="min-w-0 scroll-my-20 rounded-lg border border-input transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
    >
      <Toolbar editor={editor} />
      <EditorContent
        editor={editor}
        onKeyDownCapture={submitOnModifiedEnter}
        className="max-h-[50dvh] overflow-y-auto"
      />
    </div>
  )
}
