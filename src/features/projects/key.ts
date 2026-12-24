const MAX_LENGTH = 4

/** Suggests a card prefix: initials for several words ("Home Lab" → HL), else the first letters. */
export function suggestProjectKey(name: string): string {
  const words = name
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean)
  const key = words.length > 1 ? words.map((word) => word[0]).join("") : (words[0] ?? "")
  return key.replace(/^[0-9]+/, "").slice(0, MAX_LENGTH)
}
