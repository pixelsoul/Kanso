"use client"

import { useSyncExternalStore } from "react"
import { NAV_STORAGE_KEY } from "./nav-storage"

// The page itself holds the choice, because NavScript sets it before React starts. Styles use it
// through `nav-collapsed:`, so the nav never changes width while the page loads.
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getCollapsed = () => document.documentElement.dataset.nav === "collapsed"

function setCollapsed(isCollapsed: boolean) {
  const value = isCollapsed ? "collapsed" : "open"
  document.documentElement.dataset.nav = value
  listeners.forEach((listener) => listener())
  try {
    localStorage.setItem(NAV_STORAGE_KEY, value)
  } catch {
    // Storage can be blocked; the choice then lasts until the page is reloaded.
  }
}

export function useNavCollapsed() {
  const isCollapsed = useSyncExternalStore(subscribe, getCollapsed, () => false)
  return { isCollapsed, setCollapsed }
}
