"use client"

import { useEditorState, type Editor } from "@tiptap/react"
import { Bold, Code, Heading, Italic, List, ListOrdered, SquareCode } from "lucide-react"
import { LanguageSelect } from "./language-select"
import { LinkButton } from "./link-button"
import { ToolbarButton } from "./toolbar-button"

const HEADING = { level: 2 } as const

/** What the cursor is in, to show it on the buttons. */
const readState = ({ editor }: { editor: Editor }) => ({
  isBold: editor.isActive("bold"),
  isItalic: editor.isActive("italic"),
  isHeading: editor.isActive("heading"),
  isBulletList: editor.isActive("bulletList"),
  isOrderedList: editor.isActive("orderedList"),
  isCode: editor.isActive("code"),
  isCodeBlock: editor.isActive("codeBlock"),
})

export function Toolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({ editor, selector: readState })
  const change = () => editor.chain().focus()

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex flex-wrap items-center gap-0.5 border-b border-input p-1.5"
    >
      <ToolbarButton
        label="Bold"
        icon={Bold}
        isActive={state.isBold}
        onClick={() => change().toggleBold().run()}
      />
      <ToolbarButton
        label="Italic"
        icon={Italic}
        isActive={state.isItalic}
        onClick={() => change().toggleItalic().run()}
      />
      <ToolbarButton
        label="Heading"
        icon={Heading}
        isActive={state.isHeading}
        onClick={() =>
          state.isHeading ? change().setParagraph().run() : change().toggleHeading(HEADING).run()
        }
      />
      <ToolbarButton
        label="Bullet list"
        icon={List}
        isActive={state.isBulletList}
        onClick={() => change().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Numbered list"
        icon={ListOrdered}
        isActive={state.isOrderedList}
        onClick={() => change().toggleOrderedList().run()}
      />
      <LinkButton editor={editor} />
      <ToolbarButton
        label="Inline code"
        icon={Code}
        isActive={state.isCode}
        onClick={() => change().toggleCode().run()}
      />
      <ToolbarButton
        label="Code snippet"
        icon={SquareCode}
        isActive={state.isCodeBlock}
        onClick={() => change().toggleCodeBlock().run()}
      />
      {state.isCodeBlock && <LanguageSelect editor={editor} />}
    </div>
  )
}
