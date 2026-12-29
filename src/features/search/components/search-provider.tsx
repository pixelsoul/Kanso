"use client"

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react"
import { useSearchShortcut } from "../shortcut"
import { SearchDialog } from "./search-dialog"

const OpenSearchContext = createContext<() => void>(() => {})

export const useOpenSearch = () => use(OpenSearchContext)

/** One search window for every page, opened with a button or the keyboard. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const focusedBefore = useRef<Element | null>(null)

  const changeOpen = useCallback((open: boolean) => {
    if (open) focusedBefore.current = document.activeElement
    setIsOpen(open)
  }, [])
  const open = useCallback(() => changeOpen(true), [changeOpen])
  useSearchShortcut(useCallback(() => changeOpen(!isOpen), [changeOpen, isOpen]))

  function returnFocus(event: Event) {
    event.preventDefault()
    if (focusedBefore.current instanceof HTMLElement) focusedBefore.current.focus()
  }

  return (
    <OpenSearchContext value={open}>
      {children}
      <SearchDialog isOpen={isOpen} onOpenChange={changeOpen} onCloseAutoFocus={returnFocus} />
    </OpenSearchContext>
  )
}
