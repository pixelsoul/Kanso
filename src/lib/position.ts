import { generateKeyBetween } from "fractional-indexing"

export type Positioned = { id: string; position: string }

/** Position for a new item after everything in `siblings`, which must be sorted. */
export function positionAtEnd(siblings: Positioned[]): string {
  return generateKeyBetween(siblings.at(-1)?.position ?? null, null)
}

/** Position for a new item before everything in `siblings`, which must be sorted. */
export function positionAtStart(siblings: Positioned[]): string {
  return generateKeyBetween(null, siblings[0]?.position ?? null)
}

/**
 * Position that puts `movingId` right before `beforeId`, or at the end when `beforeId` is null or
 * no longer there. Only the moved item changes, so nobody else's order is rewritten.
 */
export function positionBefore(
  siblings: Positioned[],
  movingId: string,
  beforeId: string | null,
): string {
  const others = siblings.filter((sibling) => sibling.id !== movingId)
  const index = others.findIndex((sibling) => sibling.id === beforeId)
  if (index === -1) return positionAtEnd(others)
  return generateKeyBetween(others[index - 1]?.position ?? null, others[index].position)
}

/** `count` positions in ascending order, for seeding a new list. */
export function initialPositions(count: number): string[] {
  const positions: string[] = []
  for (let i = 0; i < count; i++) {
    positions.push(generateKeyBetween(positions.at(-1) ?? null, null))
  }
  return positions
}
