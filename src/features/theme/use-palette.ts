"use client"

import { useSyncExternalStore } from "react"
import { DEFAULT_PALETTE, PALETTE_STORAGE_KEY, type PaletteId } from "./palettes"

// The page itself holds the current palette, because PaletteScript sets it before React starts.
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getPalette = () =>
  (document.documentElement.dataset.palette as PaletteId | undefined) ?? DEFAULT_PALETTE

function setPalette(id: PaletteId) {
  document.documentElement.dataset.palette = id
  listeners.forEach((listener) => listener())
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, id)
  } catch {
    // Storage can be blocked; the palette then lasts until the page is reloaded.
  }
}

export function usePalette() {
  const palette = useSyncExternalStore(subscribe, getPalette, () => DEFAULT_PALETTE)
  return { palette, setPalette }
}
