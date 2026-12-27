export type ByteRange = { start: number; end: number }

/**
 * Reads a header like "bytes=100-199", which video players send to skip ahead. Null means the whole
 * file, also for forms nobody needs here, and "invalid" is a range outside the file.
 */
export function parseRange(header: string | null, size: number): ByteRange | "invalid" | null {
  const match = header?.match(/^bytes=(\d*)-(\d*)$/)
  if (!match || (!match[1] && !match[2])) return null

  const [, first, last] = match
  const range = first
    ? { start: Number(first), end: last ? Math.min(Number(last), size - 1) : size - 1 }
    : { start: Math.max(size - Number(last), 0), end: size - 1 }
  return range.start <= range.end ? range : "invalid"
}
