"use client"

import { lazy, Suspense, useRef } from "react"
import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Hint } from "@/components/shared/hint"
import { Button } from "@/components/ui/button"
import { languageName } from "../languages"

const HighlightedCode = lazy(() => import("./highlighted-code"))

type CodeBlockProps = { code: string; language?: string }

/** A code snippet with a button to copy it. */
export function CodeBlock({ code, language }: CodeBlockProps) {
  const element = useRef<HTMLElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      toast.success("Code copied.")
    } catch {
      // Browsers only allow copying on https or localhost, and home servers often use plain http.
      window.getSelection()?.selectAllChildren(element.current!)
      toast.info("Code selected. Copy it with Ctrl+C or Cmd+C.")
    }
  }

  return (
    <div className="code-block">
      <div className="flex items-center justify-between py-1.5 pr-1.5 pl-4 text-xs text-muted-foreground">
        {language ? languageName(language) : "Code"}
        <Hint text="Copy">
          <Button variant="ghost" size="icon-xs" aria-label="Copy code" onClick={copy}>
            <Copy />
          </Button>
        </Hint>
      </div>
      {/* Focusable, so it can be scrolled sideways with the keyboard. */}
      <pre tabIndex={0}>
        <code ref={element}>
          {language ? (
            <Suspense fallback={code}>
              <HighlightedCode code={code} language={language} />
            </Suspense>
          ) : (
            code
          )}
        </code>
      </pre>
    </div>
  )
}
