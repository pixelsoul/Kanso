export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-8 px-page py-8">
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {["a", "b", "c"].map((key) => (
          <div key={key} className="h-32 rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  )
}
