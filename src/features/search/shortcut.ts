"use client"

import { useEffect, useSyncExternalStore } from "react"

const subscribe = () => () => {}
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)

/** The server can't know the keyboard, so it shows the most common one. */
export const useShortcutLabel = () =>
  useSyncExternalStore(
    subscribe,
    () => (isMac() ? "⌘K" : "Ctrl K"),
    () => "Ctrl K",
  )

function isShortcut(event: KeyboardEvent) {
  const hasModifier = isMac() ? event.metaKey : event.ctrlKey
  return hasModifier && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k"
}

export function useSearchShortcut(onPress: () => void) {
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (!isShortcut(event) || event.defaultPrevented) return
      // Some browsers would go to their own search.
      event.preventDefault()
      if (!event.repeat) onPress()
    }
    document.addEventListener("keydown", handleKey)
    return () => document.removeEventListener("keydown", handleKey)
  }, [onPress])
}
