"use client"

import { toTicks } from "../scale"
import type { TrendPoint } from "../trend"
import { Panel } from "./panel"
import { Plot } from "./plot"

/** Whether the work is getting less: a burndown chart. */
export function OpenChart({ points }: { points: TrendPoint[] }) {
  const ticks = toTicks(Math.max(...points.map((point) => point.open)))
  const highest = ticks[ticks.length - 1]
  const x = (i: number) => ((i + 0.5) / points.length) * 100
  const y = (open: number) => 100 - (open / highest) * 100
  const line = points.map(({ open }, i) => `${x(i)},${y(open)}`).join(" ")
  const last = points.length - 1

  return (
    <Panel title="Open cards over time" description="Going down means the work is getting done.">
      <Plot
        label="Open cards over time"
        points={points}
        ticks={ticks}
        read={({ open }) => [{ label: "open", value: open, color: "bg-primary" }]}
      >
        {/* Stretched to the plot's size. The line keeps its thickness. */}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <polygon points={`${x(0)},100 ${line} ${x(last)},100`} className="fill-primary/10" />
          <polyline
            points={line}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-primary stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
          />
        </svg>
        <span
          className="absolute size-2 -translate-1/2 rounded-full bg-primary ring-2 ring-card"
          style={{ left: `${x(last)}%`, top: `${y(points[last].open)}%` }}
        />
      </Plot>
    </Panel>
  )
}
