"use client"

import { cn } from "@/lib/utils"
import { toTicks } from "../scale"
import type { TrendPoint } from "../trend"
import { Panel } from "./panel"
import { Plot } from "./plot"

const SERIES = [
  { key: "added", label: "added", color: "bg-chart-1" },
  { key: "finished", label: "finished", color: "bg-chart-2" },
] as const

/** Whether cards are finished as fast as new ones come in. */
export function FlowChart({ points }: { points: TrendPoint[] }) {
  const ticks = toTicks(Math.max(...points.flatMap(({ added, finished }) => [added, finished])))
  const highest = ticks[ticks.length - 1]

  return (
    <Panel
      title="Added and finished"
      description="More added than finished means the work is piling up."
    >
      <div className="grid gap-5">
        <Plot
          label="Cards added and finished"
          points={points}
          ticks={ticks}
          read={(point) =>
            SERIES.map(({ key, label, color }) => ({ label, value: point[key], color }))
          }
        >
          <div className="absolute inset-0 flex">
            {points.map((point) => (
              <div key={point.bucket.name} className="flex min-w-0 flex-1 justify-center">
                <div className="flex w-3/4 items-end justify-center gap-0.5">
                  {SERIES.map(({ key, color }) => (
                    <div
                      key={key}
                      className={cn("max-w-5 flex-1 rounded-t-sm", color)}
                      style={{ height: `${(point[key] / highest) * 100}%` }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Plot>
        <ul aria-hidden className="flex gap-5 text-sm text-muted-foreground">
          {SERIES.map(({ key, label, color }) => (
            <li key={key} className="flex items-center gap-2">
              <span className={cn("size-2.5 rounded-sm", color)} />
              <span className="inline-block first-letter:uppercase">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}
