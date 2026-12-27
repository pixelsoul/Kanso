const UNITS = ["KB", "MB", "GB"]
const STEP = 1024

/** A size people can read, such as "3.4 MB". */
export function formatSize(bytes: number) {
  if (bytes < STEP) return `${bytes} ${bytes === 1 ? "byte" : "bytes"}`
  let size = bytes / STEP
  let unit = 0
  // From 999.5 on, rounding would show 1000 or more.
  while (size >= 999.5 && unit < UNITS.length - 1) {
    size /= STEP
    unit++
  }
  return `${size < 9.95 ? Number(size.toFixed(1)) : Math.round(size)} ${UNITS[unit]}`
}
