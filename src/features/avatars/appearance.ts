import { LABEL_COLORS, type LabelColor } from "@/features/labels/colors"

export type AvatarUser = {
  id: string
  name: string
  /** Null until the person changes something. */
  avatar: { color: LabelColor | null; photoId: string | null } | null
}

/** Gray looks like a deleted account, so nobody gets it without choosing it. */
const AVATAR_COLORS = LABEL_COLORS.filter((color) => color !== "gray")

/** The first letters of the first and last name: "Ana Maria Silva" becomes "AS". */
export function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words
  // Array.from keeps characters such as emoji in one piece.
  return ends.map((word) => Array.from(word)[0] ?? "").join("").toUpperCase()
}

/** The chosen color, or else one based on the id, so it stays the same after a new name. */
export function avatarColor({ id, avatar }: Omit<AvatarUser, "name">): LabelColor {
  if (avatar?.color) return avatar.color
  let sum = 0
  for (const character of id) sum = (sum * 31 + character.charCodeAt(0)) % 1_000_003
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}
