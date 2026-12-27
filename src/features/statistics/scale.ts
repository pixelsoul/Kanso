const MAX_STEPS = 4

/** Round numbers from 0 up to at least the highest value, for along a chart's axis. */
export function toTicks(highest: number): number[] {
  const step = roundUp(Math.max(highest, 1) / MAX_STEPS)
  const steps = Math.max(1, Math.ceil(highest / step))
  return Array.from({ length: steps + 1 }, (_, i) => i * step)
}

/** To 1, 2 or 5, or one of those with zeros. These count cards, so never less than 1. */
function roundUp(value: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 1)))
  return [1, 2, 5, 10].map((n) => n * power).find((n) => n >= value)!
}
