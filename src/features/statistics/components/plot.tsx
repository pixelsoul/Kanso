"use client"

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { TrendPoint } from "../trend"
import { PlotReadout, type Reading } from "./plot-readout"

type PlotProps = {
  /** What it shows, for screen readers. */
  label: string
  points: TrendPoint[]
  /** Along the vertical axis, from 0 up. */
  ticks: number[]
  /** What the readout says about a point. */
  read: (point: TrendPoint) => Reading[]
  /** The lines or bars. They fill the plot, and each point has an equal part of its width. */
  children: ReactNode
}

/** Names along the horizontal axis that fit next to each other on a phone. */
const MAX_NAMES = 5

/** A chart's axes, and the readout for the point under the pointer or chosen with arrow keys. */
export function Plot({ label, points, ticks, read, children }: PlotProps) {
  const [active, setActive] = useState<number | null>(null)
  const last = points.length - 1
  const highest = ticks[ticks.length - 1]
  const namesEvery = Math.ceil(points.length / MAX_NAMES)
  const activePoint = active === null ? undefined : points[active]

  function follow({ currentTarget, clientX }: PointerEvent) {
    const { left, width } = currentTarget.getBoundingClientRect()
    const index = Math.floor(((clientX - left) / width) * points.length)
    setActive(Math.min(last, Math.max(0, index)))
  }

  function step(event: KeyboardEvent) {
    const steps = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!steps) return
    event.preventDefault()
    setActive((current) => Math.min(last, Math.max(0, (current ?? last) + steps)))
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-xs text-muted-foreground">
      <div aria-hidden className="relative h-52 min-w-5 tabular-nums">
        {/* Takes the width of the longest number, as the others are placed freely. */}
        <span className="invisible">{highest}</span>
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 translate-y-1/2 leading-none"
            style={{ bottom: `${(tick / highest) * 100}%` }}
          >
            {tick}
          </span>
        ))}
      </div>
      <div
        role="group"
        aria-label={`${label}. Use the left and right arrow keys to read it.`}
        tabIndex={0}
        className="relative h-52 touch-pan-y rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setActive(null)}
        onFocus={(event) => event.target.matches(":focus-visible") && setActive(last)}
        onBlur={() => setActive(null)}
        onKeyDown={step}
      >
        {ticks.map((tick) => (
          <div
            key={tick}
            className="absolute inset-x-0 border-t"
            style={{ bottom: `${(tick / highest) * 100}%` }}
          />
        ))}
        {active !== null && (
          <div
            className="absolute inset-y-0 rounded-sm bg-foreground/5"
            style={{ left: `${(active / points.length) * 100}%`, width: `${100 / points.length}%` }}
          />
        )}
        {children}
        <div role="status">
          {activePoint && (
            <PlotReadout
              name={activePoint.bucket.name}
              readings={read(activePoint)}
              // From 0 at the left edge to 1 at the right edge.
              place={last === 0 ? 0.5 : active! / last}
            />
          )}
        </div>
      </div>
      <div aria-hidden className="col-start-2 flex">
        {points.map(({ bucket }, i) => (
          <span key={bucket.name} className="flex min-w-0 flex-1 justify-center">
            <span className={cn("whitespace-nowrap", (last - i) % namesEvery !== 0 && "hidden")}>
              {bucket.tick}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
