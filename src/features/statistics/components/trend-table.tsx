import type { TrendPoint } from "../trend"

/** The numbers behind the charts, newest first. */
export function TrendTable({ points }: { points: TrendPoint[] }) {
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">
        Show the charts as a table
      </summary>
      <div className="mt-4 max-w-2xl overflow-x-auto rounded-2xl border bg-card px-6 py-3">
        <table className="w-full tabular-nums">
          <thead>
            <tr className="text-muted-foreground *:py-2 *:font-medium">
              <th className="text-left">Period</th>
              <th className="text-right">Added</th>
              <th className="text-right">Finished</th>
              <th className="text-right">Open at the end</th>
            </tr>
          </thead>
          <tbody>
            {points.toReversed().map(({ bucket, added, finished, open }) => (
              <tr key={bucket.name} className="border-t *:py-2">
                <th className="pr-4 text-left font-normal">{bucket.name}</th>
                <td className="text-right">{added}</td>
                <td className="text-right">{finished}</td>
                <td className="text-right">{open}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
