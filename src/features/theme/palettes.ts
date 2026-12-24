/** The colors of each one are in src/app/themes.css. */
export const PALETTES = [
  { id: "graphite", name: "Graphite" },
  { id: "slate", name: "Slate" },
  { id: "mocha", name: "Mocha" },
  { id: "forest", name: "Forest" },
  { id: "plum", name: "Plum" },
  { id: "mono", name: "Mono" },
] as const

export type Palette = (typeof PALETTES)[number]
export type PaletteId = Palette["id"]

export const DEFAULT_PALETTE: PaletteId = "graphite"
export const PALETTE_STORAGE_KEY = "palette"
