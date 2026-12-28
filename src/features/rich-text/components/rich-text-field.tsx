"use client"

import { lazy, Suspense } from "react"
import type { EditorProps } from "./editor"

const Editor = lazy(() => import("./editor"))

/** A field for text with formatting, which is Markdown on the outside. Loads the editor when first shown. */
export function RichTextField(props: EditorProps) {
  return (
    <Suspense fallback={<div aria-busy className="h-36 rounded-lg border border-input" />}>
      <Editor {...props} />
    </Suspense>
  )
}
