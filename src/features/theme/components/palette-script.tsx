import { PALETTE_STORAGE_KEY, PALETTES } from "../palettes"

const ids = JSON.stringify(PALETTES.map((palette) => palette.id))
const key = JSON.stringify(PALETTE_STORAGE_KEY)
const script = `try{var p=localStorage.getItem(${key});if(${ids}.includes(p))document.documentElement.dataset.palette=p}catch{}`

/** Applies the saved palette before the page is first drawn, so the default one never flashes. */
export function PaletteScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
