import { TriangleAlert } from "lucide-react"

export function FailureNotice({ count, error }: { count: number; error: string }) {
  return (
    <div role="status" className="flex gap-3 rounded-xl border border-destructive/40 p-5">
      <TriangleAlert className="mt-1 size-4 shrink-0 text-destructive" aria-hidden />
      <div className="grid min-w-0 gap-1">
        <p className="font-medium">
          {count === 1 ? "1 email couldn't be sent" : `${count} emails couldn't be sent`}
        </p>
        <p className="text-sm break-words text-muted-foreground">{error}</p>
        <p className="text-sm text-muted-foreground">
          They are tried again for about half a day, and right after you save new settings.
        </p>
      </div>
    </div>
  )
}
