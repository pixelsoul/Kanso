"use client"

import { useEditorState, type Editor } from "@tiptap/react"
import { ChoiceSelect } from "@/components/shared/choice-select"
import { LANGUAGES, languageName } from "../languages"

const PLAIN = "plain"
const OPTIONS = [{ id: PLAIN, name: "Plain text" }, ...LANGUAGES]

/** For the code snippet the cursor is in. */
export function LanguageSelect({ editor }: { editor: Editor }) {
  const language = useEditorState({
    editor,
    selector: ({ editor }) =>
      (editor.getAttributes("codeBlock").language as string | null) ?? PLAIN,
  })
  return (
    <ChoiceSelect
      label="Language"
      options={OPTIONS}
      value={language}
      placeholder={languageName(language)}
      onChange={(id) =>
        editor
          .chain()
          .updateAttributes("codeBlock", { language: id === PLAIN ? null : id })
          .run()
      }
      // As high as the buttons, so the text below stays in place when this appears.
      className="ml-auto w-36 text-xs data-[size=default]:h-8"
    />
  )
}
