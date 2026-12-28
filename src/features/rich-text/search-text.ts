/** Used for formatting, or put in front of it to mean the character itself. */
export const MARKUP = "\\*_~`"

/**
 * What to compare when searching, so "a bold word" finds "a **bold** word". Do the same to what is
 * searched for: it may have these characters too, as in `snake_case`.
 */
export const toSearchText = (text: string) => text.toLowerCase().replace(/[\\*_~`]/g, "")

export function includesText(text: string, part: string) {
  const words = toSearchText(part)
  // Someone may look for just such a character.
  return words ? toSearchText(text).includes(words) : text.includes(part)
}
