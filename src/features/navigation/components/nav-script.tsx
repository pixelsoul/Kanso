import { NAV_STORAGE_KEY } from "../nav-storage"

const key = JSON.stringify(NAV_STORAGE_KEY)
const script = `var n;try{n=localStorage.getItem(${key})}catch{}document.documentElement.dataset.nav=n==="open"||n==="collapsed"?n:matchMedia("(width < 96rem)").matches?"collapsed":"open"`

/** Before the page is first drawn: the nav as it was left, or collapsed on smaller screens. */
export function NavScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
