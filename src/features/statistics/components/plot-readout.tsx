import { cn } from "@/lib/utils"

export type Reading = {
  label: string
  value: number
  /** The background color its line or bar has. */
  color: string
}

type PlotReadoutProps = { name: string; readings: Reading[]; place: number }

export function PlotReadout({ name, readings, place }: PlotReadoutProps) {
  return (
    <div
      // Shifted by the same share of its own width, so it never sticks out at either side.
      style={{ left: `${place * 100}%`, transform: `translateX(-${place * 100}%)` }}
      className="pointer-events-none absolute bottom-full z-10 mb-2 grid w-max gap-1.5 rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-md"
    >
      <span className="text-muted-foreground">{name}</span>
      {readings.map(({ label, value, color }) => (
        <span key={label} className="flex items-center gap-2">
          <span aria-hidden className={cn("h-0.5 w-3 rounded-full", color)} />
          <span className="font-semibold">{value}</span>
          <span className="text-muted-foreground">{label}</span>
        </span>
      ))}
    </div>
  )
}
