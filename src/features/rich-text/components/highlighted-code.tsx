import { toJsxRuntime } from "hast-util-to-jsx-runtime"
import { Fragment, jsx, jsxs } from "react/jsx-runtime"
import { highlighter } from "../highlighter"

type HighlightedCodeProps = { code: string; language: string }

/** Loaded separately, with the highlighter. */
export default function HighlightedCode({ code, language }: HighlightedCodeProps) {
  if (!highlighter.registered(language)) return code
  return toJsxRuntime(highlighter.highlight(language, code), { Fragment, jsx, jsxs })
}
