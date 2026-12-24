import Link from "next/link"

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">It may have been deleted, or you may not have access.</p>
      <Link href="/" className="underline underline-offset-4">
        Go to your projects
      </Link>
    </main>
  )
}
