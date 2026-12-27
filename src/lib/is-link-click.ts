import type { MouseEvent } from "react"

/** For closing a menu once the user follows any link in it. */
export const isLinkClick = ({ target }: MouseEvent) =>
  target instanceof Element && target.closest("a") !== null
